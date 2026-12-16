import UIKit
import Capacitor
import EventKit

/// Trägt Termine direkt in den iPhone-Kalender ein; dafür reicht das Recht „nur hinzufügen“.
/// Erst beim Entfernen fragt das iPhone nach vollem Zugriff, weil iOS Termine sonst nicht löschen lässt.
@objc(KalenderPlugin)
public class KalenderPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "KalenderPlugin"
    public let jsName = "Kalender"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "eintragen", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "entfernen", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "oeffnen", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "einstellungen", returnType: CAPPluginReturnPromise)
    ]
    private let store = EKEventStore()

    /// termine: [{titel, notiz, ort, url, ganztag, start, ende, alarme: [Sekunden ab Beginn]}]
    /// Antwort: {ok: true, anzahl} oder {ok: false, grund: "verboten"}; alles andere ist ein Fehler
    @objc func eintragen(_ call: CAPPluginCall) {
        let termine = (call.getArray("termine") ?? []).compactMap { $0 as? JSObject }
        guard !termine.isEmpty else { call.reject("Keine Termine übergeben"); return }
        let weiter: (Bool, Error?) -> Void = { erlaubt, _ in
            DispatchQueue.main.async {
                guard erlaubt else { call.resolve(["ok": false, "grund": "verboten"]); return }
                do {
                    try self.speichern(termine)
                    call.resolve(["ok": true, "anzahl": termine.count])
                } catch {
                    self.store.reset()
                    call.reject("Eintragen fehlgeschlagen: \(error.localizedDescription)")
                }
            }
        }
        if #available(iOS 17.0, *) {
            store.requestWriteOnlyAccessToEvents(completion: weiter)
        } else {
            store.requestAccess(to: .event, completion: weiter)
        }
    }

    /// Löscht die von Race Hunt eingetragenen Termine eines Laufs: nur genau diese Titel und nur mit dem Vermerk „(aus Race Hunt)“
    /// titel: [String], tag: Lauftag. Antwort: {ok: true, anzahl} oder {ok: false, grund: "verboten"}
    @objc func entfernen(_ call: CAPPluginCall) {
        let titel = Set((call.getArray("titel") ?? []).compactMap { $0 as? String })
        guard !titel.isEmpty, let tag = datum(call.getString("tag"), true) else { call.reject("Angaben fehlen"); return }
        let weiter: (Bool, Error?) -> Void = { erlaubt, _ in
            DispatchQueue.main.async {
                guard erlaubt else { call.resolve(["ok": false, "grund": "verboten"]); return }
                self.store.reset()
                let t: TimeInterval = 86400
                let suche = self.store.predicateForEvents(withStart: tag.addingTimeInterval(-730 * t), end: tag.addingTimeInterval(60 * t), calendars: nil)
                let funde = self.store.events(matching: suche).filter { titel.contains($0.title ?? "") && ($0.notes ?? "").contains("(aus Race Hunt)") }
                do {
                    for e in funde { try self.store.remove(e, span: .thisEvent, commit: false) }
                    try self.store.commit()
                    call.resolve(["ok": true, "anzahl": funde.count])
                } catch {
                    self.store.reset()
                    call.reject("Entfernen fehlgeschlagen: \(error.localizedDescription)")
                }
            }
        }
        if #available(iOS 17.0, *) {
            store.requestFullAccessToEvents(completion: weiter)
        } else {
            store.requestAccess(to: .event, completion: weiter)
        }
    }

    /// Öffnet die Kalender-App am Tag „tag“ (2027-04-18)
    @objc func oeffnen(_ call: CAPPluginCall) {
        guard let tag = datum(call.getString("tag"), true),
              let url = URL(string: "calshow:\(Int(tag.timeIntervalSinceReferenceDate) + 12 * 3600)") else { call.reject("Datum nicht lesbar"); return }
        DispatchQueue.main.async {
            UIApplication.shared.open(url) { ok in
                if ok { call.resolve() } else { call.reject("Kalender-App nicht verfügbar") }
            }
        }
    }

    /// Öffnet die Seite von Race Hunt in den iPhone-Einstellungen
    @objc func einstellungen(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            guard let url = URL(string: UIApplication.openSettingsURLString) else { call.reject("Nicht verfügbar"); return }
            UIApplication.shared.open(url) { _ in call.resolve() }
        }
    }

    private struct Fehler: LocalizedError { let errorDescription: String? }

    private func speichern(_ termine: [JSObject]) throws {
        guard let kalender = store.defaultCalendarForNewEvents else { throw Fehler(errorDescription: "Kein Kalender vorhanden") }
        for t in termine {
            let ganztag = t["ganztag"] as? Bool ?? false
            guard let start = datum(t["start"] as? String, ganztag), let ende = datum(t["ende"] as? String, ganztag) else {
                throw Fehler(errorDescription: "Datum nicht lesbar")
            }
            let e = EKEvent(eventStore: store)
            e.calendar = kalender
            e.title = t["titel"] as? String ?? "Lauf"
            e.notes = t["notiz"] as? String
            if let ort = t["ort"] as? String, !ort.isEmpty { e.location = ort }
            if let u = t["url"] as? String, !u.isEmpty { e.url = URL(string: u) }
            e.isAllDay = ganztag
            if !ganztag { e.timeZone = KalenderPlugin.berlin }
            e.startDate = start
            e.endDate = ende
            e.availability = .free
            for s in (t["alarme"] as? [JSValue]) ?? [] {
                if let sek = (s as? NSNumber)?.doubleValue { e.addAlarm(EKAlarm(relativeOffset: sek)) }
            }
            try store.save(e, span: .thisEvent, commit: false)
        }
        try store.commit()
    }

    private static let berlin = TimeZone(identifier: "Europe/Berlin") ?? .current

    /// Ganztägig „2027-05-08“ (Tag am Gerät), sonst „2027-05-08T10:30“ in deutscher Zeit
    private func datum(_ text: String?, _ ganztag: Bool) -> Date? {
        guard let text = text else { return nil }
        let f = DateFormatter()
        f.locale = Locale(identifier: "en_US_POSIX")
        f.calendar = Calendar(identifier: .gregorian)
        f.timeZone = ganztag ? .current : KalenderPlugin.berlin
        f.dateFormat = ganztag ? "yyyy-MM-dd" : "yyyy-MM-dd'T'HH:mm"
        return f.date(from: text)
    }
}

/// Die Race-Hunt-Ansicht: wie von Capacitor, dazu der eigene Kalender-Baustein
class RaceHuntViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(KalenderPlugin())
    }
}
