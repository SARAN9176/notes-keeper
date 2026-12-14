
import { useEffect, useMemo, useState } from "react";
import {
  Plus, Search, Pin, Trash2, Edit3, X,
  FileText, Star, LayoutGrid, Clock,
  StickyNote, Check, Menu
} from "lucide-react";
import "./App.css";

const initialNotes = [
  {
    id: 1,
    title: "Welcome to Notes Keeper!",
    content: "Your ideas, plans and thoughts — all in one place. Start creating your notes!",
    category: "Personal",
    color: "purple",
    pinned: true,
    updated: new Date().toISOString()
  },
  {
    id: 2,
    title: "Project Ideas",
    content: "Build amazing React applications and add them to my portfolio.",
    category: "Work",
    color: "green",
    pinned: false,
    updated: new Date().toISOString()
  }
];

const colors = ["purple", "green", "pink", "blue", "yellow"];

function App() {
  const [notes, setNotes] = useState(() => {
    try {
      const saved = localStorage.getItem("notesKeeper");
      return saved ? JSON.parse(saved) : initialNotes;
    } catch {
      return initialNotes;
    }
  });

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All Notes");
  const [showEditor, setShowEditor] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [form, setForm] = useState({
    title: "",
    content: "",
    category: "Personal",
    color: "purple"
  });

  useEffect(() => {
    localStorage.setItem("notesKeeper", JSON.stringify(notes));
  }, [notes]);

  const filteredNotes = useMemo(() => {
    return notes
      .filter(note => {
        const matchesSearch =
          note.title.toLowerCase().includes(search.toLowerCase()) ||
          note.content.toLowerCase().includes(search.toLowerCase());

        const matchesFilter =
          filter === "All Notes" ||
          (filter === "Pinned" && note.pinned) ||
          note.category === filter;

        return matchesSearch && matchesFilter;
      })
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return b.pinned - a.pinned;
        return new Date(b.updated) - new Date(a.updated);
      });
  }, [notes, search, filter]);

  const openNewNote = () => {
    setEditingId(null);
    setForm({
      title: "",
      content: "",
      category: "Personal",
      color: "purple"
    });
    setShowEditor(true);
  };

  const openEditNote = note => {
    setEditingId(note.id);
    setForm({
      title: note.title,
      content: note.content,
      category: note.category,
      color: note.color
    });
    setShowEditor(true);
  };

  const saveNote = e => {
    e.preventDefault();
    if (!form.title.trim() && !form.content.trim()) return;

    if (editingId) {
      setNotes(prev => prev.map(note =>
        note.id === editingId
          ? { ...note, ...form, updated: new Date().toISOString() }
          : note
      ));
    } else {
      setNotes(prev => [{
        id: Date.now(),
        ...form,
        pinned: false,
        updated: new Date().toISOString()
      }, ...prev]);
    }

    setShowEditor(false);
  };

  const deleteNote = id => {
    if (window.confirm("Delete this note?")) {
      setNotes(prev => prev.filter(note => note.id !== id));
    }
  };

  const togglePin = id => {
    setNotes(prev => prev.map(note =>
      note.id === id
        ? { ...note, pinned: !note.pinned }
        : note
    ));
  };

  const dateFormat = date =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });

  const menuItems = [
    { name: "All Notes", icon: LayoutGrid },
    { name: "Pinned", icon: Star },
    { name: "Personal", icon: StickyNote },
    { name: "Work", icon: FileText },
    { name: "Ideas", icon: Clock }
  ];

  return (
    <div className="app">
      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon"><StickyNote size={25} /></div>
          <span>Note<span className="brand-highlight">Flow.</span></span>
          <button className="mobile-close" onClick={() => setMobileMenu(false)}>
            <X size={20}/>
          </button>
        </div>

        <button className="new-note-btn" onClick={openNewNote}>
          <Plus size={20}/> Create New Note
        </button>

        <p className="side-label">WORKSPACE</p>
        <nav className="menu-list">
          {menuItems.map(item => {
            const Icon = item.icon;
            return (
              <button
                key={item.name}
                className={`menu-item ${filter === item.name ? "active" : ""}`}
                onClick={() => {
                  setFilter(item.name);
                  setMobileMenu(false);
                }}
              >
                <Icon size={19}/>
                <span>{item.name}</span>
                {item.name === "All Notes" &&
                  <span className="menu-count">{notes.length}</span>}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="storage-card">
            <div className="storage-icon"><Check size={18}/></div>
            <div>
              <strong>Auto Saved</strong>
              <p>Your notes stay on this device.</p>
            </div>
          </div>
          <p className="sidebar-footer">NOTE FLOW © 2026</p>
        </div>
      </aside>

      {mobileMenu && (
        <div className="overlay" onClick={() => setMobileMenu(false)} />
      )}

      <main className="main-content">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobileMenu(true)}>
            <Menu size={23}/>
          </button>
          <div className="breadcrumb">Workspace <span>/</span> {filter}</div>
          <div className="top-actions">
            <div className="saved-status"><span/> All changes saved</div>
            <div className="avatar">S</div>
          </div>
        </header>

        <section className="welcome-section">
          <div>
            <div className="eyebrow"><span/> YOUR PERSONAL SPACE</div>
            <h1>Ideas deserve<br/>a <span>beautiful place.</span></h1>
            <p>Capture your thoughts. Organize your world.</p>
          </div>
          <div className="welcome-art">
            <div className="art-circle circle-one"/>
            <div className="art-circle circle-two"/>
            <div className="art-note"><StickyNote size={52}/></div>
            <span className="art-spark">✦</span>
          </div>
        </section>

        <section className="stats-row">
          <div className="stat-card stat-purple">
            <div className="stat-icon"><FileText size={21}/></div>
            <div><p>Total Notes</p><strong>{notes.length}</strong></div>
          </div>
          <div className="stat-card stat-green">
            <div className="stat-icon"><Star size={21}/></div>
            <div><p>Pinned Notes</p><strong>{notes.filter(n => n.pinned).length}</strong></div>
          </div>
          <div className="stat-card stat-pink">
            <div className="stat-icon"><Clock size={21}/></div>
            <div><p>Categories</p><strong>{new Set(notes.map(n => n.category)).size}</strong></div>
          </div>
        </section>

        <section className="notes-section">
          <div className="section-heading">
            <div>
              <h2>{filter}</h2>
              <p>Manage your thoughts and ideas</p>
            </div>
            <button className="create-btn" onClick={openNewNote}>
              <Plus size={18}/> New Note
            </button>
          </div>

          <div className="search-box">
            <Search size={20}/>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search your notes..."
            />
            <span>⌕</span>
          </div>

          {filteredNotes.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon"><FileText size={34}/></div>
              <h3>No notes found</h3>
              <p>Create a new note or try another search.</p>
              <button className="create-btn" onClick={openNewNote}>
                <Plus size={18}/> Create Note
              </button>
            </div>
          ) : (
            <div className="notes-grid">
              {filteredNotes.map(note => (
                <article className={`note-card note-${note.color}`} key={note.id}>
                  <div className="note-top">
                    <span className="category-tag">{note.category}</span>
                    <button
                      className={`pin-btn ${note.pinned ? "is-pinned" : ""}`}
                      title="Pin note"
                      onClick={() => togglePin(note.id)}
                    >
                      <Pin size={17}/>
                    </button>
                  </div>
                  <h3>{note.title || "Untitled"}</h3>
                  <p className="note-description">{note.content}</p>
                  <div className="note-bottom">
                    <span>{dateFormat(note.updated)}</span>
                    <div className="note-actions">
                      <button title="Edit" onClick={() => openEditNote(note)}>
                        <Edit3 size={16}/>
                      </button>
                      <button title="Delete" onClick={() => deleteNote(note.id)}>
                        <Trash2 size={16}/>
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <footer className="main-footer">
          Made with <span>♥</span> for your ideas. <strong>NoteFlow.</strong>
        </footer>
      </main>

      {showEditor && (
        <div className="modal-backdrop" onClick={() => setShowEditor(false)}>
          <form className="editor-modal" onSubmit={saveNote} onClick={e => e.stopPropagation()}>
            <div className="modal-heading">
              <div>
                <span className="eyebrow">YOUR CREATIVE SPACE</span>
                <h2>{editingId ? "Edit Note" : "Create a Note"}</h2>
              </div>
              <button type="button" className="close-btn" onClick={() => setShowEditor(false)}>
                <X size={21}/>
              </button>
            </div>

            <label>NOTE TITLE</label>
            <input
              className="editor-input"
              placeholder="Give your note a title..."
              value={form.title}
              onChange={e => setForm({...form, title: e.target.value})}
              autoFocus
            />

            <label>YOUR THOUGHTS</label>
            <textarea
              className="editor-textarea"
              placeholder="Start writing something wonderful..."
              value={form.content}
              onChange={e => setForm({...form, content: e.target.value})}
              rows="6"
            />

            <label>CATEGORY</label>
            <select
              className="editor-input"
              value={form.category}
              onChange={e => setForm({...form, category: e.target.value})}
            >
              <option>Personal</option>
              <option>Work</option>
              <option>Ideas</option>
            </select>

            <label>NOTE COLOR</label>
            <div className="color-picker">
              {colors.map(color => (
                <button
                  key={color}
                  type="button"
                  className={`color-dot dot-${color} ${form.color === color ? "selected" : ""}`}
                  onClick={() => setForm({...form, color})}
                  aria-label={color}
                />
              ))}
            </div>

            <div className="modal-actions">
              <button type="button" className="cancel-btn" onClick={() => setShowEditor(false)}>
                Cancel
              </button>
              <button type="submit" className="save-btn">
                <Check size={18}/> {editingId ? "Update Note" : "Save Note"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default App;
