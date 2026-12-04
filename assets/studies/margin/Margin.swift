import AppKit
import SwiftUI

struct Galley: Identifiable {
    let id: Int
    let title: String
    let section: String
    let copy: String
    let caption: String

    static let issue = [
        Galley(id: 8, title: "The shape of an ebb", section: "Tide tables",
               copy: "At the edge of the causeway, the water draws a new line twice a day. By the time the ink has dried, the shore has changed again.",
               caption: "Waterline study near the causeway."),
        Galley(id: 16, title: "A room made of paper", section: "Working spaces",
               copy: "In the bindery every shelf remembers a different forest. Fold a sheet into quarters and even the thin afternoon light has somewhere to rest.",
               caption: "Fold studies from the bindery table."),
        Galley(id: 24, title: "The last blue hour", section: "Field observations",
               copy: "Just before the lamps come on, the hills flatten into a single mark. The lookout stays another minute to see which edge disappears first.",
               caption: "Horizon study from the west lookout.")
    ]
}

struct Mark: Codable, Equatable {
    var note = ""
    var ready = false
}

struct IssueFile: Codable {
    var version = 1
    var marks: [Int: Mark] = [:]
}

enum Tray: String, CaseIterable, Identifiable {
    case proof = "In proof"
    case ready = "Ready"
    var id: Self { self }
}

@MainActor
final class Desk: ObservableObject {
    @Published var tray = Tray.proof
    @Published var selected: Int?
    @Published private(set) var marks: [Int: Mark] = [:]
    @Published private var drafts: [Int: String] = [:]
    @Published var message = ""
    @Published private(set) var readable = true
    let file: URL

    init(file: URL) {
        self.file = file
        do {
            let data = try Data(contentsOf: file)
            let saved = try JSONDecoder().decode(IssueFile.self, from: data)
            guard saved.version == 1 else { throw CocoaError(.fileReadCorruptFile) }
            marks = saved.marks
        } catch let error as CocoaError where error.code == .fileReadNoSuchFile {
            // A fresh issue has no saved corrections yet.
        } catch {
            readable = false
            message = "The saved issue could not be read. Its file has been preserved."
        }
        selected = visible.first?.id
    }

    var visible: [Galley] { Galley.issue.filter { mark($0.id).ready == (tray == .ready) } }
    func mark(_ id: Int) -> Mark { marks[id] ?? Mark() }
    func note(_ id: Int) -> String { drafts[id] ?? mark(id).note }
    func edit(_ text: String, id: Int) {
        drafts[id] = text
        message = ""
    }
    func changeTray(_ newTray: Tray) {
        tray = newTray
        if !visible.contains(where: { $0.id == selected }) { selected = visible.first?.id }
        if readable { message = "" }
    }
    func moveSelection(_ offset: Int) {
        guard !visible.isEmpty else { return }
        let index = visible.firstIndex(where: { $0.id == selected }) ?? 0
        selected = visible[min(max(index + offset, 0), visible.count - 1)].id
    }
    func commit(_ id: Int, ready: Bool) {
        guard readable else { return }
        var revised = marks
        revised[id] = Mark(note: note(id), ready: ready)
        do {
            try FileManager.default.createDirectory(at: file.deletingLastPathComponent(), withIntermediateDirectories: true)
            try JSONEncoder().encode(IssueFile(marks: revised)).write(to: file, options: .atomic)
            let moved = ready != mark(id).ready
            marks = revised
            drafts[id] = nil
            if moved { tray = ready ? .ready : .proof }
            if selected != id { selected = id }
            message = moved ? (ready ? "Moved to Ready." : "Returned to proof.") : "Correction saved."
        } catch {
            message = "Could not save here. Your edit is still in the note field."
        }
    }
}

struct Plate: View {
    let folio: Int
    let color: Color
    var body: some View {
        Canvas { context, frame in
            let width = frame.width, height = frame.height
            for band in 0..<13 {
                var path = Path()
                for i in 0...150 {
                    let x = Double(i) / 150
                    let baseline = 0.12 + Double(band) * 0.055
                    let shift = Double(band) * 0.037
                    let wave: Double
                    switch folio {
                    case 8: wave = sin(x * 9.5 + shift) * 0.115 + cos(x * 18 - shift) * 0.047
                    case 16: wave = abs(x - 0.44 - shift / 4) * 0.53 - abs(x - 0.77) * 0.22
                    default: wave = sin(x * 5 - shift) * 0.1 + max(0, 0.26 - abs(x - 0.6))
                    }
                    let point = CGPoint(x: x * width, y: (baseline + wave) * height)
                    if i == 0 { path.move(to: point) } else { path.addLine(to: point) }
                }
                context.stroke(path, with: .color(color), lineWidth: band % 4 == 0 ? 1.6 : 0.8)
            }
        }
        .accessibilityHidden(true)
    }
}

struct Folio: View {
    let galley: Galley
    private let ink = Color(red: 0.16, green: 0.15, blue: 0.12)
    private let rust = Color(red: 0.60, green: 0.24, blue: 0.14)
    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack {
                Text("SOUNDINGS").tracking(2)
                Spacer()
                Text("FOLIO " + String(format: "%02d", galley.id))
            }
            .font(.system(.caption, design: .monospaced).weight(.medium))
            Rectangle().fill(ink).frame(height: 1)
            Text(galley.section).font(.system(.caption, design: .serif).italic()).foregroundStyle(rust)
            Text(galley.title).font(.system(size: 39, weight: .regular, design: .serif))
            Text(galley.copy).font(.system(size: 16, design: .serif)).lineSpacing(3)
            Plate(folio: galley.id, color: rust).frame(height: 65).padding(.top, 3)
            Text(galley.caption).font(.system(.caption, design: .serif).italic())
        }
        .foregroundStyle(ink)
        .padding(24)
        .background(Color(red: 0.965, green: 0.947, blue: 0.89))
        .overlay { Rectangle().strokeBorder(ink.opacity(0.13), lineWidth: 1) }
    }
}

struct DeskView: View {
    @ObservedObject var desk: Desk
    @FocusState private var editing: Bool

    var body: some View {
        HSplitView {
            VStack(alignment: .leading, spacing: 12) {
                Text("Margin").font(.system(size: 31, weight: .semibold, design: .serif))
                Text("Soundings · Issue 04").font(.callout).foregroundStyle(.secondary)
                Picker("Proof status", selection: Binding(get: { desk.tray }, set: desk.changeTray)) {
                    ForEach(Tray.allCases) { Text($0.rawValue).tag($0) }
                }.pickerStyle(.segmented).labelsHidden()
                List(selection: $desk.selected) {
                    ForEach(desk.visible) { item in
                        VStack(alignment: .leading, spacing: 4) {
                            Text(item.title).font(.headline)
                            Text("Folio " + String(format: "%02d", item.id) + " · " + item.section)
                                .font(.caption).foregroundStyle(.secondary)
                        }
                        .padding(.vertical, 4).tag(item.id)
                    }
                }.listStyle(.sidebar)
            }
            .padding(16).frame(minWidth: 200, idealWidth: 227, maxWidth: 265)
            if let id = desk.selected, let galley = Galley.issue.first(where: { $0.id == id }) {
                ScrollView {
                    VStack(alignment: .leading, spacing: 14) {
                        Folio(galley: galley)
                        Text("Correction note").font(.headline)
                        TextField("Enter a correction for this folio", text: Binding(
                            get: { desk.note(id) },
                            set: { desk.edit($0, id: id) }
                        ), axis: .vertical)
                        .focused($editing).textFieldStyle(.roundedBorder).lineLimit(2...5)
                        .accessibilityLabel("Correction note")
                        HStack {
                            Button("Save note") { desk.commit(id, ready: desk.mark(id).ready) }
                                .disabled(!desk.readable || desk.note(id) == desk.mark(id).note)
                            Spacer()
                            Button(desk.mark(id).ready ? "Return to proof" : "Mark ready") {
                                desk.commit(id, ready: !desk.mark(id).ready)
                            }
                            .disabled(!desk.readable)
                            .buttonStyle(.borderedProminent)
                        }
                        if !desk.message.isEmpty { Text(desk.message).font(.callout).foregroundStyle(.secondary) }
                    }
                    .padding(22).frame(maxWidth: 740)
                }
                .frame(maxWidth: .infinity)
            } else {
                VStack(spacing: 10) {
                    Image(systemName: "doc.text.magnifyingglass").font(.largeTitle)
                    Text(desk.tray == .ready ? "No ready galleys" : "No galleys in proof").font(.title2)
                    Button(desk.tray == .ready ? "Show in proof" : "Show ready") {
                        desk.changeTray(desk.tray == .ready ? .proof : .ready)
                    }
                }.frame(maxWidth: .infinity, maxHeight: .infinity)
            }
        }
        .frame(minWidth: 710, minHeight: 515)
        .onReceive(NotificationCenter.default.publisher(for: .editCorrection)) { _ in editing = true }
    }
}

extension Notification.Name {
    static let editCorrection = Notification.Name("margin.editCorrection")
}

final class MarginDelegate: NSObject, NSApplicationDelegate {
    func applicationDidFinishLaunching(_ notification: Notification) {
        NSApp.setActivationPolicy(.regular)
        NSApp.activate(ignoringOtherApps: true)
    }
    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { true }
}

@main
struct MarginApp: App {
    @NSApplicationDelegateAdaptor(MarginDelegate.self) var delegate
    @StateObject private var desk: Desk
    init() {
        let env = ProcessInfo.processInfo.environment
        let fallback = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
            .appendingPathComponent("Margin Study/issue.json")
        let file = env["MARGIN_STORE"].map { URL(fileURLWithPath: $0) } ?? fallback
        _desk = StateObject(wrappedValue: Desk(file: file))
    }
    var body: some Scene {
        Window("Margin — Soundings", id: "desk") {
            DeskView(desk: desk)
        }
        .defaultSize(width: 900, height: 655)
        .commands {
            CommandMenu("Proof") {
                Button("Save correction note") {
                    if let id = desk.selected { desk.commit(id, ready: desk.mark(id).ready) }
                }.keyboardShortcut("s")
                Button("Change proof status") {
                    if let id = desk.selected { desk.commit(id, ready: !desk.mark(id).ready) }
                }.keyboardShortcut("r", modifiers: [.command, .shift])
                Divider()
                Button("Show in proof") { desk.changeTray(.proof) }.keyboardShortcut("1")
                Button("Show ready") { desk.changeTray(.ready) }.keyboardShortcut("2")
                Divider()
                Button("Previous galley") { desk.moveSelection(-1) }
                    .keyboardShortcut(.upArrow, modifiers: [.command, .option])
                Button("Next galley") { desk.moveSelection(1) }
                    .keyboardShortcut(.downArrow, modifiers: [.command, .option])
                Button("Edit correction note") {
                    NotificationCenter.default.post(name: .editCorrection, object: nil)
                }.keyboardShortcut("e", modifiers: [.command, .option])
            }
        }
    }
}
