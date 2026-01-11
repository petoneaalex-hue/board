import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import localforage from 'localforage';
import { FaPlus, FaBook, FaStar } from 'react-icons/fa';
import './Home.css';

const Home = () => {
  const [notes, setNotes] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    // Load notes from storage
    const loadNotes = async () => {
      const keys = await localforage.keys();
      const loadedNotes = [];
      for (const key of keys) {
        if (key.startsWith('note_')) {
          const note = await localforage.getItem(key);
          loadedNotes.push(note);
        }
      }
      setNotes(loadedNotes);
    };
    loadNotes();
  }, []);

  const createNewNote = async () => {
    const id = Date.now().toString();
    const newNote = {
      id,
      name: `مذكرة جديدة ${notes.length + 1}`,
      createdAt: new Date().toISOString(),
      isFavorite: false,
      preview: null // Could be a dataURL screenshot
    };
    
    await localforage.setItem(`note_${id}`, newNote);
    navigate(`/board/${id}`);
  };

  const openNote = (id) => {
    navigate(`/board/${id}`);
  };

  return (
    <div className="home-container">
      <header className="home-header">
        <h1>مذكراتي</h1>
        <button className="add-btn" onClick={createNewNote}>
          <FaPlus /> مذكرة جديدة
        </button>
      </header>
      
      <div className="notes-grid">
        {notes.length === 0 ? (
          <p className="no-notes">لا توجد مذكرات، ابدأ واحدة جديدة!</p>
        ) : (
          notes.map(note => (
            <div key={note.id} className="note-card" onClick={() => openNote(note.id)}>
              <div className="note-preview">
                {note.preview ? <img src={note.preview} alt="preview" /> : <FaBook size={40} color="#ccc"/>}
              </div>
              <div className="note-info">
                <h3>{note.name}</h3>
                <span>{new Date(note.createdAt).toLocaleDateString('ar-EG')}</span>
                {note.isFavorite && <FaStar className="fav-icon" />}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Home;
