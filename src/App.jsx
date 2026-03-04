import React, { useState, useEffect, useRef } from 'react';
import { Routes, Route, Link, useNavigate, useParams } from 'react-router-dom';
import { Plus, Trash2, Edit, ChevronLeft, ChevronRight, RotateCw, Save, X, Volume2, BookOpen, PenTool, LayoutGrid, Folder, FolderPlus, Check, CheckCircle, Settings, FileText, Image as ImageIcon, Flame, Bell, VolumeX, Shuffle, Filter, Play, Pause, Flag, Shuffle as ShuffleIcon, GraduationCap } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';
import { TOEIC_SETS, TOEIC_FOLDER } from './data/toeicData';
import { HSK1_SETS, HSK1_FOLDER } from './data/hsk1Data';
import { HSK2_SETS, HSK2_FOLDER } from './data/hsk2Data';

// Helper for classes
function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// --- Local Storage Helper ---
const STORAGE_KEY = 'flashcard-app-data';
const FOLDER_STORAGE_KEY = 'flashcard-app-folders';

const getSets = () => {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
};

const saveSets = (sets) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sets));
};

const getFolders = () => {
  const data = localStorage.getItem(FOLDER_STORAGE_KEY);
  return data ? JSON.parse(data) : [];
};

const saveFolders = (folders) => {
  localStorage.setItem(FOLDER_STORAGE_KEY, JSON.stringify(folders));
};

// --- Sound Helper ---
const playGameSound = (type) => {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  
  const ctx = new AudioContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  
  osc.connect(gain);
  gain.connect(ctx.destination);
  
  const now = ctx.currentTime;
  
  if (type === 'correct') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, now);
      osc.frequency.exponentialRampToValueAtTime(1000, now + 0.1);
      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
      osc.start(now);
      osc.stop(now + 0.5);
  } else if (type === 'wrong') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.linearRampToValueAtTime(100, now + 0.3);
      gain.gain.setValueAtTime(0.3, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.3);
      osc.start(now);
      osc.stop(now + 0.3);
  } else if (type === 'complete') {
      const notes = [523.25, 659.25, 783.99, 1046.50]; // C, E, G, C
      notes.forEach((freq, i) => {
          const oscN = ctx.createOscillator();
          const gainN = ctx.createGain();
          oscN.connect(gainN);
          gainN.connect(ctx.destination);
          
          oscN.type = 'triangle';
          oscN.frequency.value = freq;
          
          const time = now + i * 0.1;
          gainN.gain.setValueAtTime(0.2, time);
          gainN.gain.exponentialRampToValueAtTime(0.01, time + 0.4);
          
          oscN.start(time);
          oscN.stop(time + 0.4);
      });
  }
};

// --- Components ---

// 1. Dashboard (Home)
function Dashboard({ sets, folders, onDeleteSet, onDeleteFolder, studyProgress = {}, streak = 0, onSaveReminder, reminderTime, reminderMessage, playSound }) {
  const [showReminderModal, setShowReminderModal] = useState(false);
  const [tempTime, setTempTime] = useState(reminderTime || '');
  const [tempMessage, setTempMessage] = useState(reminderMessage || '');

  const handleSave = () => {
    onSaveReminder(tempTime, tempMessage);
    setShowReminderModal(false);
    
    if (tempTime) {
      // Request permission immediately
      if (Notification.permission !== 'granted') {
        Notification.requestPermission().then(permission => {
          if (permission === 'granted') {
            playSound && playSound();
            new Notification("Đã bật nhắc nhở!", {
              body: `Bạn sẽ được nhắc nhở vào lúc ${tempTime} hàng ngày.\nLời nhắn: ${tempMessage || "Hãy dành chút thời gian để ôn tập từ vựng nhé!"}`
            });
          }
        });
      }
    }
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Thư viện của bạn</h1>
        <div className="flex items-center gap-6">
          <button 
            onClick={() => setShowReminderModal(true)}
            className={`flex items-center gap-2 px-4 py-2 rounded-full border font-bold transition ${
              reminderTime 
                ? 'bg-purple-50 text-purple-600 border-purple-100' 
                : 'bg-gray-50 text-gray-500 border-gray-200 hover:bg-gray-100'
            }`}
            title="Cài đặt nhắc nhở"
          >
             <Bell size={20} className={reminderTime ? "fill-purple-500 text-purple-600" : ""} />
             <span>{reminderTime || 'Nhắc nhở'}</span>
          </button>
          
          <div className="flex items-center gap-2 bg-orange-50 text-orange-600 px-4 py-2 rounded-full border border-orange-100 font-bold" title="Chuỗi ngày học tập">
             <Flame size={20} className="fill-orange-500 text-orange-600 animate-pulse" />
             <span>{streak} ngày</span>
          </div>
          <div className="flex gap-4">
            <Link 
              to="/create-folder" 
              className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-gray-50 transition font-medium"
            >
              <FolderPlus size={20} />
              <span>Tạo thư mục</span>
            </Link>
            <Link 
              to="/create" 
              className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition font-medium"
            >
              <Plus size={20} />
              <span>Tạo học phần</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Reminder Modal */}
      {showReminderModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl p-6 w-full max-w-sm shadow-xl">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold">Cài đặt nhắc nhở</h3>
                    <button onClick={() => setShowReminderModal(false)} className="text-gray-500 hover:text-gray-700">
                        <X size={24} />
                    </button>
                </div>
                
                <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Chọn thời gian nhắc nhở hàng ngày
                    </label>
                    <input 
                        type="time" 
                        value={tempTime}
                        onChange={(e) => setTempTime(e.target.value)}
                        className="w-full p-3 border rounded-lg text-lg text-center font-bold tracking-widest bg-gray-50 mb-4"
                    />
                    
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Lời nhắn nhắc nhở (Tùy chọn)
                    </label>
                    <textarea 
                        value={tempMessage}
                        onChange={(e) => setTempMessage(e.target.value)}
                        placeholder="Ví dụ: Đã đến giờ học rồi, cố lên!"
                        className="w-full p-3 border rounded-lg text-sm bg-gray-50 min-h-[80px]"
                    />

                    <p className="text-xs text-gray-500 mt-2 text-center">
                        Bạn sẽ nhận được thông báo trình duyệt vào giờ này.
                    </p>
                    
                    <div className="mt-4 flex justify-center">
                        <button 
                            onClick={playSound}
                            className="text-purple-600 text-sm flex items-center gap-1 hover:underline"
                        >
                            <Volume2 size={16} /> Nghe thử âm thanh
                        </button>
                    </div>
                </div>

                <div className="flex gap-3">
                    {reminderTime && (
                        <button 
                            onClick={() => { setTempTime(''); onSaveReminder(''); setShowReminderModal(false); }}
                            className="flex-1 px-4 py-2 border border-red-200 text-red-600 rounded-lg hover:bg-red-50 font-medium"
                        >
                            Tắt nhắc nhở
                        </button>
                    )}
                    <button 
                        onClick={handleSave}
                        className="flex-1 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 font-medium"
                    >
                        Lưu cài đặt
                    </button>
                </div>
            </div>
        </div>
      )}

      {/* Folders Section */}
      {folders.length > 0 && (
        <div className="mb-12">
          <h2 className="text-lg font-bold text-gray-600 uppercase mb-4 tracking-wide">Thư mục</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {folders.map(folder => (
              <div key={folder.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition flex flex-col justify-between h-full">
                <div>
                  <div className="flex items-start justify-between mb-2">
                    <Link to={`/folder/${folder.id}`} className="flex items-center gap-2 text-xl font-semibold hover:underline decoration-blue-500 underline-offset-4 text-gray-800">
                      <Folder size={24} className="text-yellow-500 fill-yellow-500" />
                      {folder.title}
                    </Link>
                    <button onClick={() => onDeleteFolder(folder.id)} className="text-gray-400 hover:text-red-500">
                      <Trash2 size={18} />
                    </button>
                  </div>
                  <p className="text-gray-500 text-sm mb-4 line-clamp-2">{folder.description || 'Không có mô tả'}</p>
                </div>
                <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  {(folder.setIds || []).length} học phần
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sets Section */}
      <div>
        <h2 className="text-lg font-bold text-gray-600 uppercase mb-4 tracking-wide">Học phần</h2>
        {sets.length === 0 ? (
          <div className="text-center text-gray-500 mt-10">
            <p className="text-xl">Chưa có học phần nào.</p>
            <p>Hãy tạo học phần đầu tiên của bạn!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sets.map(set => {
              const learnedCount = (studyProgress[set.id] || []).length;
              const totalCount = set.cards?.length || 0;
              const progressPercent = totalCount > 0 ? Math.round((learnedCount / totalCount) * 100) : 0;

              return (
              <div key={set.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition">
                <h3 className="text-xl font-semibold mb-2">{set.title}</h3>
                <p className="text-gray-500 mb-4">{totalCount} thuật ngữ</p>
                
                {/* Progress Bar */}
                <div className="mb-4">
                  <div className="flex justify-between text-xs text-gray-500 mb-1 font-semibold">
                    <span>ĐÃ THUỘC</span>
                    <span>{progressPercent}%</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div 
                      className="bg-green-500 h-2 rounded-full transition-all duration-500" 
                      style={{ width: `${progressPercent}%` }}
                    ></div>
                  </div>
                </div>
                
                <div className="flex flex-col gap-2">
                  <div className="grid grid-cols-2 gap-2 mb-2">
                     <Link to={`/study/${set.id}`} className="flex items-center justify-center gap-1 bg-indigo-50 text-indigo-700 py-2 rounded hover:bg-indigo-100 font-medium text-sm">
                      <BookOpen size={16}/> Thẻ ghi nhớ
                     </Link>
                     <Link to={`/learn/${set.id}`} className="flex items-center justify-center gap-1 bg-green-50 text-green-700 py-2 rounded hover:bg-green-100 font-medium text-sm">
                      <GraduationCap size={16}/> Học
                     </Link>
                     <Link to={`/test/${set.id}`} className="flex items-center justify-center gap-1 bg-purple-50 text-purple-700 py-2 rounded hover:bg-purple-100 font-medium text-sm">
                      <PenTool size={16}/> Kiểm tra
                     </Link>
                     <Link to={`/match/${set.id}`} className="flex items-center justify-center gap-1 bg-yellow-50 text-yellow-700 py-2 rounded hover:bg-yellow-100 font-medium text-sm">
                      <LayoutGrid size={16}/> Ghép thẻ
                     </Link>
                  </div>

                  <div className="flex gap-2 border-t pt-3 mt-1">
                    <Link to={`/edit/${set.id}`} className="flex-1 text-center py-1 text-gray-500 hover:text-blue-600 hover:bg-gray-50 rounded text-sm">
                      Chỉnh sửa
                    </Link>
                    <button onClick={() => onDeleteSet(set.id)} className="px-3 text-gray-500 hover:text-red-600 hover:bg-gray-50 rounded">
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </div>
            )})}
          </div>
        )}
      </div>
    </div>
  );
}

// 2. Create/Edit Folder
function FolderEditor({ isEdit = false, folders, sets, onSave }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedSetIds, setSelectedSetIds] = useState([]);

  useEffect(() => {
    if (isEdit && id) {
      const folder = folders.find(f => f.id === id);
      if (folder) {
        setTitle(folder.title);
        setDescription(folder.description);
        setSelectedSetIds(folder.setIds || []);
      }
    }
  }, [isEdit, id, folders]);

  const handleToggleSet = (setId) => {
    setSelectedSetIds(prev => 
      prev.includes(setId) 
        ? prev.filter(id => id !== setId) 
        : [...prev, setId]
    );
  };

  const handleSave = () => {
    if (!title.trim()) return alert('Vui lòng nhập tên thư mục');
    
    const folderData = {
      id: isEdit ? id : uuidv4(),
      title,
      description,
      setIds: selectedSetIds
    };

    onSave(folderData);
    navigate('/');
  };

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-4">
            <Link to="/" className="text-gray-500 hover:text-gray-800"><ChevronLeft/></Link>
            <h1 className="text-2xl font-bold">{isEdit ? 'Sửa thư mục' : 'Tạo thư mục mới'}</h1>
        </div>
      </div>

      <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200 space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Tên thư mục</label>
          <input 
            type="text" 
            value={title} 
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ví dụ: Sinh học"
            className="w-full text-lg border-b-2 border-gray-300 focus:border-blue-600 outline-none py-2 transition"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Mô tả (tùy chọn)</label>
          <input 
            type="text" 
            value={description} 
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Ví dụ: Các học phần ôn thi cuối kỳ"
            className="w-full text-lg border-b-2 border-gray-300 focus:border-blue-600 outline-none py-2 transition"
          />
        </div>

        {/* Set Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">Chọn học phần</label>
          {sets && sets.length > 0 ? (
            <div className="space-y-2 max-h-60 overflow-y-auto border rounded-lg p-2 custom-scrollbar">
              {sets.map(set => (
                <div 
                  key={set.id} 
                  onClick={() => handleToggleSet(set.id)}
                  className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer border transition ${
                    selectedSetIds.includes(set.id) 
                      ? 'bg-blue-50 border-blue-500' 
                      : 'hover:bg-gray-50 border-transparent'
                  }`}
                >
                  <div className={`w-5 h-5 rounded border flex items-center justify-center transition ${
                    selectedSetIds.includes(set.id) ? 'bg-blue-600 border-blue-600' : 'border-gray-300'
                  }`}>
                    {selectedSetIds.includes(set.id) && <Check size={14} className="text-white" />}
                  </div>
                  <span className="font-medium">{set.title}</span>
                  <span className="text-xs text-gray-400 ml-auto">{set.cards.length} thuật ngữ</span>
                </div>
              ))}
            </div>
          ) : (
             <p className="text-gray-500 text-sm italic p-4 text-center border rounded-lg border-dashed">Chưa có học phần nào để chọn.</p>
          )}
        </div>

        <button onClick={handleSave} className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 transition mt-4">
          {isEdit ? 'Lưu thay đổi' : 'Tạo thư mục'}
        </button>
      </div>
    </div>
  );
}

// 3. Folder Detail View
function FolderDetail({ folders, sets, onUpdateFolder }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const folder = folders.find(f => f.id === id);
  const [showAddModal, setShowAddModal] = useState(false);

  if (!folder) return <div className="p-8">Không tìm thấy thư mục</div>;

  const currentSetIds = folder.setIds || [];
  const folderSets = sets.filter(s => currentSetIds.includes(s.id));
  const availableSets = sets.filter(s => !currentSetIds.includes(s.id));

  const removeSetFromFolder = (setId) => {
    const updatedFolder = {
      ...folder,
      setIds: currentSetIds.filter(sid => sid !== setId)
    };
    onUpdateFolder(updatedFolder);
  };

  const addSetToFolder = (setId) => {
    const updatedFolder = {
      ...folder,
      setIds: [...currentSetIds, setId]
    };
    onUpdateFolder(updatedFolder);
    setShowAddModal(false);
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-start mb-8">
        <div>
           <Link to="/" className="text-gray-500 hover:text-gray-800 flex items-center gap-2 mb-4">
              <ChevronLeft size={20}/> Trở về
          </Link>
          <div className="flex items-center gap-3">
             <Folder size={32} className="text-yellow-500 fill-yellow-500" />
             <h1 className="text-3xl font-bold">{folder.title}</h1>
          </div>
          <p className="text-gray-600 mt-2 ml-11">{folder.description}</p>
          <div className="flex gap-4 mt-6 ml-11">
             <button onClick={() => setShowAddModal(true)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition">
               <Plus size={18}/> Thêm học phần
             </button>
             <Link to={`/edit-folder/${folder.id}`} className="flex items-center gap-2 bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-50 transition">
               <Edit size={18}/> Sửa
             </Link>
          </div>
        </div>
      </div>

      <div className="ml-11">
         <h2 className="text-lg font-bold text-gray-600 uppercase mb-4 tracking-wide border-b pb-2">{folderSets.length} học phần</h2>
         {folderSets.length === 0 ? (
           <p className="text-gray-500">Thư mục này chưa có học phần nào.</p>
         ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {folderSets.map(set => (
                <div key={set.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition relative group">
                  <button 
                    onClick={() => removeSetFromFolder(set.id)}
                    className="absolute top-2 right-2 p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded opacity-0 group-hover:opacity-100 transition"
                    title="Xóa khỏi thư mục"
                  >
                    <X size={20} />
                  </button>
                  <h3 className="text-xl font-semibold mb-2">{set.title}</h3>
                  <p className="text-gray-500 mb-4">{set.cards.length} thuật ngữ</p>
                  
                  <div className="grid grid-cols-2 gap-2 mb-2">
                     <Link to={`/study/${set.id}`} className="flex items-center justify-center gap-1 bg-indigo-50 text-indigo-700 py-2 rounded hover:bg-indigo-100 font-medium text-sm">
                      <BookOpen size={16}/> Thẻ ghi nhớ
                     </Link>
                     <Link to={`/learn/${set.id}`} className="flex items-center justify-center gap-1 bg-green-50 text-green-700 py-2 rounded hover:bg-green-100 font-medium text-sm">
                      <GraduationCap size={16}/> Học
                     </Link>
                     <Link to={`/test/${set.id}`} className="flex items-center justify-center gap-1 bg-purple-50 text-purple-700 py-2 rounded hover:bg-purple-100 font-medium text-sm">
                      <PenTool size={16}/> Kiểm tra
                     </Link>
                     <Link to={`/match/${set.id}`} className="flex items-center justify-center gap-1 bg-yellow-50 text-yellow-700 py-2 rounded hover:bg-yellow-100 font-medium text-sm">
                      <LayoutGrid size={16}/> Ghép thẻ
                     </Link>
                  </div>
                </div>
              ))}
            </div>
         )}
      </div>

      {/* Add Set Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 max-h-[80vh] flex flex-col">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold">Thêm học phần vào thư mục</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600"><X size={24}/></button>
            </div>
            
            <div className="overflow-y-auto flex-1">
              {availableSets.length === 0 ? (
                <p className="text-gray-500 text-center py-8">Không có học phần nào khả dụng để thêm.</p>
              ) : (
                <div className="space-y-2">
                  {availableSets.map(set => (
                    <button 
                      key={set.id} 
                      onClick={() => addSetToFolder(set.id)}
                      className="w-full text-left p-4 rounded-lg border hover:border-blue-500 hover:bg-blue-50 transition flex justify-between items-center"
                    >
                      <span className="font-medium">{set.title}</span>
                      <Plus size={18} className="text-blue-600"/>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const LANGUAGES = [
  { code: 'vi-VN', name: 'Tiếng Việt' },
  { code: 'en-US', name: 'Tiếng Anh' },
  { code: 'ja-JP', name: 'Tiếng Nhật' },
  { code: 'ko-KR', name: 'Tiếng Hàn' },
  { code: 'zh-CN', name: 'Tiếng Trung' },
  { code: 'fr-FR', name: 'Tiếng Pháp' },
  { code: 'es-ES', name: 'Tiếng Tây Ban Nha' },
  { code: 'de-DE', name: 'Tiếng Đức' },
];

// 4. Create/Edit Set
function SetEditor({ isEdit = false, sets, onSave }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [termLang, setTermLang] = useState('en-US');
  const [defLang, setDefLang] = useState('vi-VN');
  const [cards, setCards] = useState([{ id: uuidv4(), term: '', definition: '' }, { id: uuidv4(), term: '', definition: '' }]);

  // Import State
  const [showImport, setShowImport] = useState(false);
  const [importText, setImportText] = useState('');
  const [termDefDelim, setTermDefDelim] = useState('tab');
  const [cardDelim, setCardDelim] = useState('newline');
  const [customTermDefDelim, setCustomTermDefDelim] = useState('-');
  const [customCardDelim, setCustomCardDelim] = useState(';');

  useEffect(() => {
    if (isEdit && id) {
      const set = sets.find(s => s.id === id);
      if (set) {
        setTitle(set.title);
        setCards(set.cards);
        setTermLang(set.termLang || 'en-US');
        setDefLang(set.defLang || 'vi-VN');
      }
    }
  }, [isEdit, id, sets]);

  const handleCardChange = (cardId, field, value) => {
    setCards(cards.map(c => c.id === cardId ? { ...c, [field]: value } : c));
  };

  const handleImageChange = (cardId, file) => {
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCards(cards.map(c => c.id === cardId ? { ...c, image: reader.result } : c));
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = (cardId) => {
    setCards(cards.map(c => c.id === cardId ? { ...c, image: null } : c));
  };

  const addCard = () => {
    setCards([...cards, { id: uuidv4(), term: '', definition: '' }]);
  };

  const removeCard = (cardId) => {
    setCards(cards.filter(c => c.id !== cardId));
  };

  const addExtra = (cardId) => {
    setCards(cards.map(c => 
      c.id === cardId 
        ? { ...c, extras: [...(c.extras || []), { id: uuidv4(), label: 'Ghi chú', content: '' }] }
        : c
    ));
  };

  const removeExtra = (cardId, extraId) => {
    setCards(cards.map(c => 
      c.id === cardId 
        ? { ...c, extras: (c.extras || []).filter(e => e.id !== extraId) }
        : c
    ));
  };

  const updateExtra = (cardId, extraId, field, value) => {
    setCards(cards.map(c => 
      c.id === cardId 
        ? { 
            ...c, 
            extras: (c.extras || []).map(e => 
              e.id === extraId ? { ...e, [field]: value } : e
            ) 
          }
        : c
    ));
  };

  const getDelimiters = () => {
    let tDelim = '\t';
    if (termDefDelim === 'comma') tDelim = ',';
    if (termDefDelim === 'custom') tDelim = customTermDefDelim;

    let cDelim = '\n';
    if (cardDelim === 'semicolon') cDelim = ';';
    if (cardDelim === 'custom') cDelim = customCardDelim;
    
    return { tDelim, cDelim };
  };

  const parsePreview = () => {
    if (!importText.trim()) return [];
    const { tDelim, cDelim } = getDelimiters();
    
    return importText.split(cDelim)
      .map(line => line.trim())
      .filter(line => line)
      .map(line => {
        const parts = line.split(tDelim);
        return {
          term: parts[0]?.trim() || '',
          definition: parts.slice(1).join(tDelim)?.trim() || ''
        };
      })
      .filter(c => c.term || c.definition)
      .slice(0, 5);
  };

  const handleImport = () => {
    if (!importText.trim()) return;
    const { tDelim, cDelim } = getDelimiters();
    
    const newCards = importText.split(cDelim)
      .map(line => line.trim())
      .filter(line => line)
      .map(line => {
        const parts = line.split(tDelim);
        return {
          id: uuidv4(),
          term: parts[0]?.trim() || '',
          definition: parts.slice(1).join(tDelim)?.trim() || ''
        };
      })
      .filter(c => c.term || c.definition);

    if (newCards.length > 0) {
      const existingCards = cards.filter(c => c.term.trim() || c.definition.trim());
      setCards([...existingCards, ...newCards]);
      setImportText('');
      setShowImport(false);
    }
  };

  const handleSave = () => {
    if (!title.trim()) return alert('Vui lòng nhập tiêu đề');
    const validCards = cards.filter(c => c.term.trim() || c.definition.trim());
    if (validCards.length < 2) return alert('Cần ít nhất 2 thẻ để tạo học phần');

    const newSet = {
      id: isEdit ? id : uuidv4(),
      title,
      termLang,
      defLang,
      cards: validCards
    };

    onSave(newSet);
    navigate('/');
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-8 sticky top-0 bg-gray-50 py-4 z-10 border-b">
        <div className="flex items-center gap-4">
            <Link to="/" className="text-gray-500 hover:text-gray-800"><ChevronLeft/></Link>
            <h1 className="text-2xl font-bold">{isEdit ? 'Sửa học phần' : 'Tạo học phần mới'}</h1>
        </div>
        <button onClick={handleSave} className="bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-blue-700 transition">
          {isEdit ? 'Lưu thay đổi' : 'Tạo'}
        </button>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-8 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Tiêu đề</label>
          <input 
            type="text" 
            value={title} 
            onChange={(e) => setTitle(e.target.value)}
            placeholder='Nhập tiêu đề, ví dụ: "Sinh học - Chương 1"'
            className="w-full text-lg border-b-2 border-gray-300 focus:border-blue-600 outline-none py-2 transition"
          />
        </div>
        
        <div className="grid grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Ngôn ngữ thuật ngữ</label>
            <select 
              value={termLang} 
              onChange={(e) => setTermLang(e.target.value)}
              className="w-full p-2 border rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {LANGUAGES.map(lang => (
                <option key={lang.code} value={lang.code}>{lang.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Ngôn ngữ định nghĩa</label>
            <select 
              value={defLang} 
              onChange={(e) => setDefLang(e.target.value)}
              className="w-full p-2 border rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {LANGUAGES.map(lang => (
                <option key={lang.code} value={lang.code}>{lang.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-8">
        <button 
          onClick={() => setShowImport(!showImport)}
          className="flex items-center gap-2 text-blue-600 font-semibold hover:text-blue-700 transition"
        >
          {showImport ? <ChevronRight size={20} className="rotate-90 transition"/> : <ChevronRight size={20} className="transition"/>}
          <FileText size={20}/>
          Nhập dữ liệu nhanh (Word, Excel, Google Docs...)
        </button>

        {showImport && (
          <div className="mt-6 border-t pt-6 space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Dán dữ liệu của bạn vào đây
              </label>
              <textarea
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                placeholder={`Thuật ngữ 1\tĐịnh nghĩa 1\nThuật ngữ 2\tĐịnh nghĩa 2\nThuật ngữ 3\tĐịnh nghĩa 3`}
                className="w-full h-40 p-4 border rounded-lg bg-gray-50 focus:border-blue-500 outline-none font-mono text-sm"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Giữa thuật ngữ và định nghĩa</label>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" checked={termDefDelim === 'tab'} onChange={() => setTermDefDelim('tab')} className="text-blue-600"/>
                    <span>Tab</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" checked={termDefDelim === 'comma'} onChange={() => setTermDefDelim('comma')} className="text-blue-600"/>
                    <span>Phẩy (,)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" checked={termDefDelim === 'custom'} onChange={() => setTermDefDelim('custom')} className="text-blue-600"/>
                    <span>Tùy chỉnh</span>
                    {termDefDelim === 'custom' && (
                      <input 
                        type="text" 
                        value={customTermDefDelim}
                        onChange={(e) => setCustomTermDefDelim(e.target.value)}
                        className="w-20 px-2 py-1 border rounded ml-2 text-sm"
                      />
                    )}
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Giữa các thẻ</label>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" checked={cardDelim === 'newline'} onChange={() => setCardDelim('newline')} className="text-blue-600"/>
                    <span>Dòng mới</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" checked={cardDelim === 'semicolon'} onChange={() => setCardDelim('semicolon')} className="text-blue-600"/>
                    <span>Chấm phẩy (;)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" checked={cardDelim === 'custom'} onChange={() => setCardDelim('custom')} className="text-blue-600"/>
                    <span>Tùy chỉnh</span>
                    {cardDelim === 'custom' && (
                      <input 
                        type="text" 
                        value={customCardDelim}
                        onChange={(e) => setCustomCardDelim(e.target.value)}
                        className="w-20 px-2 py-1 border rounded ml-2 text-sm"
                      />
                    )}
                  </label>
                </div>
              </div>
            </div>

            {importText && (
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium text-gray-700 mb-3">Xem trước (5 thẻ đầu)</h4>
                <div className="space-y-2">
                  {parsePreview().map((p, i) => (
                    <div key={i} className="flex gap-4 p-2 bg-white border rounded">
                      <div className="flex-1 font-medium">{p.term || <span className="text-gray-400 italic">Trống</span>}</div>
                      <div className="flex-1 text-gray-600">{p.definition || <span className="text-gray-400 italic">Trống</span>}</div>
                    </div>
                  ))}
                  {parsePreview().length === 0 && <p className="text-gray-500 italic">Chưa nhận diện được dữ liệu hợp lệ</p>}
                </div>
              </div>
            )}

            <button 
              onClick={handleImport}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
            >
              Nhập dữ liệu
            </button>
          </div>
        )}
      </div>

      <div className="space-y-6">
        {cards.map((card, index) => (
          <div key={card.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 group relative">
            <div className="flex justify-between items-center mb-4 border-b pb-2">
              <span className="font-semibold text-gray-400">{index + 1}</span>
              <button onClick={() => removeCard(card.id)} className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition">
                <Trash2 size={18} />
              </button>
            </div>
            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex-1">
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Thuật ngữ</label>
                <input 
                  type="text" 
                  value={card.term}
                  onChange={(e) => handleCardChange(card.id, 'term', e.target.value)}
                  className="w-full border-b-2 border-gray-300 focus:border-blue-600 outline-none py-1 bg-transparent"
                  placeholder="Nhập thuật ngữ"
                />
              </div>
              <div className="flex-1">
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Định nghĩa</label>
                <input 
                  type="text" 
                  value={card.definition}
                  onChange={(e) => handleCardChange(card.id, 'definition', e.target.value)}
                  className="w-full border-b-2 border-gray-300 focus:border-blue-600 outline-none py-1 bg-transparent"
                  placeholder="Nhập định nghĩa"
                />
              </div>
              <div className="w-full md:w-32 flex flex-col items-center justify-center border-l pl-0 md:pl-6 border-gray-200">
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-1 self-start md:self-center">Hình ảnh</label>
                {card.image ? (
                  <div className="relative group w-20 h-20">
                    <img src={card.image} alt="Card" className="w-full h-full object-cover rounded-lg border border-gray-200" />
                    <button 
                      onClick={() => removeImage(card.id)}
                      className="absolute -top-2 -right-2 bg-white rounded-full p-1 shadow-md hover:bg-red-50 hover:text-red-500 border border-gray-200 transition"
                      title="Xóa ảnh"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <label className="cursor-pointer flex flex-col items-center justify-center w-20 h-20 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition">
                    <ImageIcon size={24} className="text-gray-400 mb-1" />
                    <span className="text-[10px] text-gray-500 font-medium">Chọn ảnh</span>
                    <input 
                      type="file" 
                      accept="image/*" 
                      className="hidden" 
                      onChange={(e) => handleImageChange(card.id, e.target.files[0])}
                    />
                  </label>
                )}
              </div>
            </div>

            {/* Extras Section */}
            {(card.extras || []).map(extra => (
              <div key={extra.id} className="mt-4 flex gap-4 items-center bg-gray-50 p-3 rounded-lg border border-gray-200">
                 <div className="w-1/4 md:w-1/6">
                    <input 
                      type="text" 
                      value={extra.label}
                      onChange={(e) => updateExtra(card.id, extra.id, 'label', e.target.value)}
                      className="w-full text-xs font-bold text-gray-500 bg-transparent border-b border-gray-300 focus:border-blue-500 outline-none uppercase"
                      placeholder="NHÃN"
                    />
                 </div>
                 <div className="flex-1">
                    <input 
                      type="text" 
                      value={extra.content}
                      onChange={(e) => updateExtra(card.id, extra.id, 'content', e.target.value)}
                      className="w-full bg-transparent outline-none text-sm"
                      placeholder="Nhập nội dung bổ sung..."
                    />
                 </div>
                 <button onClick={() => removeExtra(card.id, extra.id)} className="text-gray-400 hover:text-red-500">
                    <X size={16} />
                 </button>
              </div>
            ))}
            
            <button 
              onClick={() => addExtra(card.id)}
              className="mt-4 p-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-full transition"
              title="Thêm trường thông tin"
            >
              <Plus size={20} />
            </button>
          </div>
        ))}
      </div>

      <button onClick={addCard} className="w-full py-8 mt-8 bg-white border-2 border-dashed border-gray-300 rounded-xl text-gray-500 font-semibold hover:border-gray-400 hover:text-gray-600 transition uppercase tracking-wide">
        + Thêm thẻ
      </button>
    </div>
  );
}

// 5. Study Mode (Flashcards)
function StudyMode({ sets, studyProgress = {}, onUpdateProgress }) {
  const { id } = useParams();
  const set = sets.find(s => s.id === id);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isShuffled, setIsShuffled] = useState(false);
  const [onlyUnlearned, setOnlyUnlearned] = useState(false);
  const [isAutoPlay, setIsAutoPlay] = useState(false);
  const [displayCards, setDisplayCards] = useState([]);
  const [isTransitioning, setIsTransitioning] = useState(true);
  
  if (!set) return <div className="p-8">Không tìm thấy học phần</div>;
  if (!set.cards || set.cards.length === 0) {
    return (
      <div className="p-8 text-center">
        <h2 className="text-xl font-bold mb-4">Học phần này chưa có thẻ nào</h2>
        <Link to={`/edit/${set.id}`} className="text-blue-600 hover:underline">
          Thêm thẻ ngay
        </Link>
      </div>
    );
  }

  // Effect to handle filtering and shuffling
  useEffect(() => {
    let cards = [...set.cards];
    
    // 1. Filter
    if (onlyUnlearned) {
        const learnedIds = studyProgress[set.id] || [];
        cards = cards.filter(card => !learnedIds.includes(card.id));
    }
    
    // 2. Shuffle
    if (isShuffled) {
        for (let i = cards.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [cards[i], cards[j]] = [cards[j], cards[i]];
        }
    }
    
    setDisplayCards(cards);
    setCurrentIndex(0);
    setIsFlipped(false);
  }, [set.cards, isShuffled, onlyUnlearned, studyProgress, set.id]);

  // Effect for Auto Play
  useEffect(() => {
    let timeout;
    if (isAutoPlay && displayCards.length > 0) {
        if (!isFlipped) {
            // Đang ở mặt trước -> Đợi 3s rồi lật ra sau
            timeout = setTimeout(() => {
                setIsFlipped(true);
            }, 3000);
        } else {
            // Đang ở mặt sau -> Đợi 3s rồi chuyển thẻ tiếp theo (KHÔNG LẬT NGƯỢC LẠI)
            timeout = setTimeout(() => {
                // 1. Tắt hiệu ứng transition để thẻ "biến" về mặt trước ngay lập tức (người dùng không thấy bị lật ngược)
                setIsTransitioning(false);
                setIsFlipped(false);
                setCurrentIndex(prev => (prev + 1) % displayCards.length);

                // 2. Bật lại transition sau khi đã reset xong
                setTimeout(() => {
                    setIsTransitioning(true);
                }, 50);
            }, 3000);
        }
    }
    return () => clearTimeout(timeout);
  }, [isAutoPlay, displayCards.length, isFlipped, currentIndex]);

  const currentCard = displayCards.length > 0 ? displayCards[currentIndex] : null;
  const learnedIds = studyProgress[set.id] || [];
  const isLearned = currentCard ? learnedIds.includes(currentCard.id) : false;
  
  // Stats based on original set
  const totalLearnedCount = learnedIds.length;
  const totalProgressPercent = Math.round((totalLearnedCount / set.cards.length) * 100);

  const toggleLearned = () => {
    if (onUpdateProgress && currentCard) {
      onUpdateProgress(set.id, currentCard.id, !isLearned);
    }
  };

  const handleNext = () => {
    if (displayCards.length === 0) return;
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % displayCards.length);
  };

  const handlePrev = () => {
    if (displayCards.length === 0) return;
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev - 1 + displayCards.length) % displayCards.length);
  };

  const [voices, setVoices] = useState([]);
  const [showSettings, setShowSettings] = useState(false);
  const [selectedTermVoice, setSelectedTermVoice] = useState(null);
  const [selectedDefVoice, setSelectedDefVoice] = useState(null);

  useEffect(() => {
    const loadVoices = () => {
      setVoices(window.speechSynthesis.getVoices());
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => { window.speechSynthesis.onvoiceschanged = null; };
  }, []);

  useEffect(() => {
    // Check if termLang/defLang are missing and update state (optional, or just handle in speak/render)
    // We don't want to mutate 'set' prop directly if we can avoid it, but for simplicity we rely on 'speak' using defaults
  }, [set]);

  const speak = (text, lang) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      
      let currentVoices = voices;
      if (currentVoices.length === 0) {
        currentVoices = window.speechSynthesis.getVoices();
        if (currentVoices.length > 0) setVoices(currentVoices);
      }

      // Check for manual overrides first
      if (lang === (set.termLang || 'en-US') && selectedTermVoice) {
        const voice = currentVoices.find(v => v.name === selectedTermVoice);
        if (voice) {
            utterance.voice = voice;
            window.speechSynthesis.speak(utterance);
            return;
        }
      }

      if (lang === (set.defLang || 'vi-VN') && selectedDefVoice) {
        const voice = currentVoices.find(v => v.name === selectedDefVoice);
        if (voice) {
            utterance.voice = voice;
            window.speechSynthesis.speak(utterance);
            return;
        }
      }

      if (lang) {
        utterance.lang = lang;
        const targetLang = lang.replace('_', '-').toLowerCase();
        const langCode = targetLang.split('-')[0];

        // 1. Try exact match
        let matchingVoice = currentVoices.find(v => v.lang.replace('_', '-').toLowerCase() === targetLang);
        
        // 2. Try prefix match (e.g. en-US matches en)
        if (!matchingVoice) {
            matchingVoice = currentVoices.find(v => v.lang.replace('_', '-').toLowerCase().startsWith(langCode));
        }

        // 3. Try name match (robust fallback)
        if (!matchingVoice) {
            const keywords = {
                'vi': ['vietnamese', 'tiếng việt', 'an '], // Microsoft An
                'en': ['english', 'tiếng anh', 'us', 'uk'],
                'ja': ['japanese', 'nhật', 'haruka', 'ichiro'],
                'ko': ['korean', 'hàn', 'heami'],
                'zh': ['chinese', 'trung', 'huihui', 'yaoyao'],
                'fr': ['french', 'pháp'],
                'es': ['spanish', 'tây ban nha'],
                'de': ['german', 'đức']
            };
            
            const searchTerms = keywords[langCode] || [];
            matchingVoice = currentVoices.find(v => 
                searchTerms.some(term => v.name.toLowerCase().includes(term))
            );
        }

        if (matchingVoice) utterance.voice = matchingVoice;
      }
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto h-screen flex flex-col relative">
      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold">Cài đặt giọng đọc</h3>
                    <button onClick={() => setShowSettings(false)} className="text-gray-500 hover:text-gray-700">
                        <X size={24} />
                    </button>
                </div>
                
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Giọng đọc Thuật ngữ ({set.termLang || 'en-US'})
                        </label>
                        <select 
                            value={selectedTermVoice || ''}
                            onChange={(e) => setSelectedTermVoice(e.target.value)}
                            className="w-full p-2 border rounded-lg bg-gray-50"
                        >
                            <option value="">Tự động (Mặc định)</option>
                            {voices.map(v => (
                                <option key={v.name} value={v.name}>
                                    {v.name} ({v.lang})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Giọng đọc Định nghĩa ({set.defLang || 'vi-VN'})
                        </label>
                        <select 
                            value={selectedDefVoice || ''}
                            onChange={(e) => setSelectedDefVoice(e.target.value)}
                            className="w-full p-2 border rounded-lg bg-gray-50"
                        >
                            <option value="">Tự động (Mặc định)</option>
                            {voices.map(v => (
                                <option key={v.name} value={v.name}>
                                    {v.name} ({v.lang})
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="mt-6 flex justify-end">
                    <button 
                        onClick={() => setShowSettings(false)}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700"
                    >
                        Đóng
                    </button>
                </div>
            </div>
        </div>
      )}

      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
            <Link to="/" className="text-gray-500 hover:text-gray-700 flex items-center gap-2 mb-2">
                <ChevronLeft size={20} /> Quay lại
            </Link>
            <h1 className="text-2xl font-bold text-gray-800">{set.title}</h1>
        </div>
        <div className="flex gap-2">
            <button 
                onClick={() => setShowSettings(true)}
                className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-full transition"
                title="Cài đặt giọng nói"
            >
                <Settings size={24} />
            </button>
            <button 
                onClick={() => setIsAutoPlay(!isAutoPlay)}
                className={`p-2 rounded-full transition ${isAutoPlay ? 'text-green-600 bg-green-50' : 'text-gray-500 hover:bg-gray-100'}`}
                title="Tự động chạy"
            >
                {isAutoPlay ? <Pause size={24} /> : <Play size={24} />}
            </button>
            <button 
                onClick={() => setIsShuffled(!isShuffled)}
                className={`p-2 rounded-full transition ${isShuffled ? 'text-purple-600 bg-purple-50' : 'text-gray-500 hover:bg-gray-100'}`}
                title="Trộn thẻ"
            >
                <Shuffle size={24} />
            </button>
            <button 
                onClick={() => setOnlyUnlearned(!onlyUnlearned)}
                className={`p-2 rounded-full transition ${onlyUnlearned ? 'text-orange-600 bg-orange-50' : 'text-gray-500 hover:bg-gray-100'}`}
                title="Chỉ học thẻ chưa thuộc"
            >
                <Filter size={24} />
            </button>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex gap-4 border-b pb-4 mb-6 overflow-x-auto">
             <Link to={`/study/${set.id}`} className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg font-medium whitespace-nowrap">Thẻ ghi nhớ</Link>
             <Link to={`/learn/${set.id}`} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg font-medium whitespace-nowrap">Học</Link>
             <Link to={`/test/${set.id}`} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg font-medium whitespace-nowrap">Kiểm tra</Link>
             <Link to={`/match/${set.id}`} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg font-medium whitespace-nowrap">Ghép thẻ</Link>
      </div>

      {/* Progress Bar */}
      <div className="mb-6 bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <div className="flex justify-between text-sm mb-2 font-medium text-gray-600">
            <span>Tiến độ học tập</span>
            <span>{totalLearnedCount} / {set.cards.length} ({totalProgressPercent}%)</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
            <div 
                className="bg-green-500 h-2.5 rounded-full transition-all duration-500 ease-out" 
                style={{ width: `${totalProgressPercent}%` }}
            ></div>
        </div>
        {onlyUnlearned && (
            <div className="mt-2 text-xs text-orange-600 font-medium text-center bg-orange-50 py-1 rounded">
                Đang lọc: Chỉ hiển thị {displayCards.length} thẻ chưa thuộc
            </div>
        )}
      </div>

      {/* Empty State after Filtering */}
      {displayCards.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center bg-white rounded-3xl shadow-xl border border-gray-200 p-8 text-center">
              <CheckCircle size={64} className="text-green-500 mb-4" />
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Tuyệt vời!</h2>
              <p className="text-gray-600 mb-6">Bạn đã thuộc hết tất cả các thẻ trong bộ lọc hiện tại.</p>
              <button 
                onClick={() => setOnlyUnlearned(false)}
                className="bg-blue-600 text-white px-6 py-2 rounded-full font-medium hover:bg-blue-700 transition"
              >
                Xem lại tất cả thẻ
              </button>
          </div>
      ) : (
      /* Flashcard Area */
      <div className="flex-1 flex flex-col items-center justify-center min-h-[400px]">
        <div 
          className="relative w-full max-w-2xl aspect-[3/2] perspective-1000 cursor-pointer group"
          onClick={() => setIsFlipped(!isFlipped)}
        >
          <div className={`relative w-full h-full preserve-3d ${isTransitioning ? 'transition-all duration-500' : ''} ${isFlipped ? 'rotate-y-180' : ''}`}>
            {/* Front */}
            <div className="absolute w-full h-full backface-hidden bg-white rounded-3xl shadow-xl border border-gray-200 flex flex-col items-center justify-center p-8 hover:shadow-2xl transition-shadow">
              <div className="absolute top-6 left-6 text-sm font-bold text-gray-400 uppercase tracking-wider">Thuật ngữ</div>
              
              <div className="text-4xl font-bold text-gray-800 text-center mb-6">{currentCard.term}</div>
              
              {/* Extras on Front (Labels) */}
              {(currentCard.extras || []).length > 0 && (
                 <div className="flex gap-2 flex-wrap justify-center mb-4">
                    {currentCard.extras.filter(e => e.label).map(extra => (
                        <span key={extra.id} className="text-xs font-bold px-2 py-1 bg-gray-100 text-gray-600 rounded uppercase">
                            {extra.label}
                        </span>
                    ))}
                 </div>
              )}

              {currentCard.image && (
                <div className="w-32 h-32 mb-4">
                  <img src={currentCard.image} alt="Illustration" className="w-full h-full object-contain rounded-lg" />
                </div>
              )}
              
              <button 
                onClick={(e) => { e.stopPropagation(); speak(currentCard.term, set.termLang || 'en-US'); }}
                className="absolute bottom-6 right-6 p-3 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition"
              >
                <Volume2 size={24} />
              </button>
            </div>

            {/* Back */}
            <div className="absolute w-full h-full backface-hidden bg-white rounded-3xl shadow-xl border border-gray-200 rotate-y-180 flex flex-col items-center justify-center p-8 hover:shadow-2xl transition-shadow">
              <div className="absolute top-6 left-6 text-sm font-bold text-gray-400 uppercase tracking-wider">Định nghĩa</div>
              
              <div className="text-3xl text-gray-700 text-center leading-relaxed mb-6">{currentCard.definition}</div>
              
              {/* Extras on Back (Content) */}
              {(currentCard.extras || []).length > 0 && (
                 <div className="flex flex-col gap-2 w-full max-w-xs text-center mb-4">
                    {currentCard.extras.map(extra => (
                        <div key={extra.id} className="text-sm text-gray-600">
                            <span className="font-bold mr-2">{extra.label}:</span> {extra.content}
                        </div>
                    ))}
                 </div>
              )}

              <button 
                onClick={(e) => { e.stopPropagation(); speak(currentCard.definition, set.defLang || 'vi-VN'); }}
                className="absolute bottom-6 right-6 p-3 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition"
              >
                <Volume2 size={24} />
              </button>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-8 mt-8">
          <button 
            onClick={handlePrev}
            className="p-4 rounded-full bg-white shadow-lg text-gray-600 hover:text-blue-600 hover:scale-110 transition disabled:opacity-50"
            disabled={displayCards.length <= 1}
          >
            <ChevronLeft size={28} />
          </button>
          
          <span className="font-bold text-gray-400 text-lg min-w-[80px] text-center">
             {currentIndex + 1} / {displayCards.length}
          </span>

          <button 
            onClick={handleNext}
            className="p-4 rounded-full bg-white shadow-lg text-gray-600 hover:text-blue-600 hover:scale-110 transition disabled:opacity-50"
            disabled={displayCards.length <= 1}
          >
            <ChevronRight size={28} />
          </button>
        </div>

        {/* Mark as Learned Button */}
        <button
            onClick={toggleLearned}
            className={`mt-8 flex items-center gap-2 px-6 py-3 rounded-full font-bold shadow-md transition-all transform hover:scale-105 ${
                isLearned 
                ? 'bg-green-100 text-green-700 border-2 border-green-200' 
                : 'bg-white text-gray-500 border-2 border-gray-200 hover:border-green-400 hover:text-green-600'
            }`}
        >
            {isLearned ? <CheckCircle size={20} className="fill-green-500 text-white" /> : <Check size={20} />}
            <span>{isLearned ? "Đã thuộc thẻ này" : "Đánh dấu đã thuộc"}</span>
        </button>
      </div>
      )}
    </div>
  );
}

// 8. Learn Mode (New)
function LearnMode({ sets, studyProgress = {}, onUpdateProgress }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const set = sets.find(s => s.id === id);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null); // null, 'correct', 'wrong', 'skipped'
  const [userChoice, setUserChoice] = useState(null); 
  const [voices, setVoices] = useState([]);

  // New States for Write Mode
  const [learnMode, setLearnMode] = useState('mixed'); // 'mcq', 'write', 'mixed'
  const [inputValue, setInputValue] = useState('');
  const [hintLevel, setHintLevel] = useState(0);
  
  // Progress state
  const [streak, setStreak] = useState(0);
  const timeoutRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  // Reset input when question changes
  useEffect(() => {
    setInputValue('');
    setHintLevel(0);
  }, [currentIndex]);

  useEffect(() => {
    const loadVoices = () => {
      setVoices(window.speechSynthesis.getVoices());
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => { window.speechSynthesis.onvoiceschanged = null; };
  }, []);

  const speak = (text, lang) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      
      let currentVoices = voices;
      if (currentVoices.length === 0) {
        currentVoices = window.speechSynthesis.getVoices();
        if (currentVoices.length > 0) setVoices(currentVoices);
      }

      // Simple voice selection logic (can be expanded)
      if (lang) {
        utterance.lang = lang;
        const targetLang = lang.replace('_', '-').toLowerCase();
        const langCode = targetLang.split('-')[0];
        
        // Try exact match then prefix match
        let matchingVoice = currentVoices.find(v => v.lang.replace('_', '-').toLowerCase() === targetLang);
        if (!matchingVoice) {
            matchingVoice = currentVoices.find(v => v.lang.replace('_', '-').toLowerCase().startsWith(langCode));
        }
        if (matchingVoice) utterance.voice = matchingVoice;
      }
      window.speechSynthesis.speak(utterance);
    }
  };

  useEffect(() => {
    if (set && set.cards) {
       // Helper to create a question object
       const createQuestion = (card, mode) => {
         const otherCards = set.cards.filter(c => c.id !== card.id);
         const distractors = otherCards
            .sort(() => 0.5 - Math.random())
            .slice(0, 3)
            .map(c => c.term);
         
         const options = [...distractors, card.term].sort(() => 0.5 - Math.random());
         
         return {
            id: `${card.id}-${mode}-${uuidv4()}`,
            cardId: card.id,
            question: card.definition,
            correctAnswer: card.term,
            image: card.image,
            options,
            term: card.term,
            initialMode: mode
         };
       };

       let q = [];
       if (learnMode === 'mixed') {
           // Generate both MCQ and Write for each card
           const mcq = set.cards.map(card => createQuestion(card, 'mcq'));
           const write = set.cards.map(card => createQuestion(card, 'write'));
           q = [...mcq, ...write];
       } else {
           // Generate single mode
           q = set.cards.map(card => createQuestion(card, learnMode));
       }
       
       // Shuffle
       q = q.sort(() => 0.5 - Math.random());
       setQuestions(q);
       setCurrentIndex(0);
       setStreak(0);
       setInputValue('');
       setSelectedAnswer(null);
    }
  }, [set, learnMode]);

  const handleAnswer = (answer) => {
     if (selectedAnswer) return; 
     
     setUserChoice(answer);
     const currentQ = questions[currentIndex];
     
     if (answer === currentQ.correctAnswer) {
         processCorrectResult(currentQ);
     } else {
         processWrongResult(currentQ);
     }
  };

  const handleWriteSubmit = (e) => {
    if (e) e.preventDefault();
    if (selectedAnswer) return;
    if (!inputValue.trim()) return;

    const currentQ = questions[currentIndex];
    const isCorrect = inputValue.trim().toLowerCase() === currentQ.correctAnswer.toLowerCase();

    if (isCorrect) {
        processCorrectResult(currentQ);
    } else {
        processWrongResult(currentQ);
    }
  };

  const processCorrectResult = (currentQ) => {
    playGameSound('correct');
    setSelectedAnswer('correct');
    setStreak(prev => prev + 1);
    if (onUpdateProgress) onUpdateProgress(set.id, currentQ.cardId, true);
    
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
        nextQuestion();
    }, 1500);
  };

  const processWrongResult = (currentQ) => {
    playGameSound('wrong');
    setSelectedAnswer('wrong');
    setStreak(0);
    if (onUpdateProgress) onUpdateProgress(set.id, currentQ.cardId, false);

    // Add repeat question at the end of the queue
    const retryQ = { 
        ...currentQ, 
        id: `${currentQ.id}-retry-${Date.now()}`,
        isRetry: true 
    };
    
    setQuestions(prev => [...prev, retryQ]);
  };

  const handleDontKnow = () => {
      if (selectedAnswer) return;
      playGameSound('wrong');
      setSelectedAnswer('skipped');
      setStreak(0);
      const currentQ = questions[currentIndex];
      if (onUpdateProgress) onUpdateProgress(set.id, currentQ.cardId, false);

      // Add repeat question at the end
      const retryQ = { 
        ...currentQ, 
        id: `${currentQ.id}-retry-${Date.now()}`,
        isRetry: true 
      };
    
      setQuestions(prev => [...prev, retryQ]);
  };

  const nextQuestion = () => {
      if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
          timeoutRef.current = null;
      }
      
      if (currentIndex < questions.length - 1) {
          setCurrentIndex(prev => prev + 1);
          setSelectedAnswer(null);
          setUserChoice(null);
      } else {
          // Finished
          playGameSound('complete');
          alert("Chúc mừng! Bạn đã hoàn thành bài học.");
          navigate(`/study/${set.id}`);
      }
  };

  const toggleHint = () => {
      setHintLevel(prev => prev + 1);
  };

  if (!set) return <div>Không tìm thấy học phần</div>;
  if (questions.length === 0) return <div className="p-8 text-center">Đang tải câu hỏi...</div>;

  const currentQ = questions[currentIndex];
  if (!currentQ) return null; // Safety check

  const progressPercent = Math.round(((currentIndex) / questions.length) * 100);
  const currentMode = learnMode === 'mixed' ? currentQ.initialMode : learnMode;

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto h-screen flex flex-col">
        {/* Header */}
        <div className="mb-6">
            <div className="flex justify-between items-start mb-4">
                <div>
                    <Link to="/" className="text-gray-500 hover:text-gray-800 flex items-center gap-2 mb-2">
                        <ChevronLeft size={20}/> Trở về
                    </Link>
                    <h1 className="text-2xl md:text-3xl font-bold">{set.title}: Học</h1>
                </div>
                
                {/* Mode Toggle */}
                <div className="bg-gray-100 p-1 rounded-lg flex gap-1">
                    <button 
                        onClick={() => setLearnMode('mixed')}
                        className={`p-2 rounded-md transition-all ${learnMode === 'mixed' ? 'bg-white shadow text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                        title="Trộn lẫn"
                    >
                        <ShuffleIcon size={20} />
                    </button>
                    <button 
                        onClick={() => setLearnMode('mcq')}
                        className={`p-2 rounded-md transition-all ${learnMode === 'mcq' ? 'bg-white shadow text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                        title="Trắc nghiệm"
                    >
                        <LayoutGrid size={20} />
                    </button>
                    <button 
                        onClick={() => setLearnMode('write')}
                        className={`p-2 rounded-md transition-all ${learnMode === 'write' ? 'bg-white shadow text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                        title="Gõ phím"
                    >
                        <PenTool size={20} />
                    </button>
                </div>
            </div>
            
            {/* Progress Bar with Flame */}
            <div className="relative mb-6 pt-6">
                <div className="flex gap-1 h-3 w-full">
                    {questions.map((_, idx) => (
                        <div 
                            key={idx}
                            className={`flex-1 rounded-full transition-all ${
                                idx < currentIndex ? 'bg-yellow-400' : 
                                idx === currentIndex ? 'bg-yellow-200' : 'bg-gray-200'
                            }`}
                        ></div>
                    ))}
                </div>
                {/* Flame Icon Positioned */}
                <div 
                    className="absolute top-0 transition-all duration-500 flex flex-col items-center transform -translate-x-1/2"
                    style={{ left: `${((currentIndex) / questions.length) * 100}%` }}
                >
                    <div className="bg-white rounded-full p-1 shadow-sm border border-yellow-100">
                        <Flame size={24} className="fill-orange-500 text-orange-600" />
                    </div>
                    <div className="text-xs font-bold text-orange-600 bg-orange-50 px-2 rounded-full border border-orange-100 mt-1">
                        {streak}
                    </div>
                </div>
            </div>

            <div className="flex gap-4 border-b pb-4 overflow-x-auto">
                 <Link to={`/study/${set.id}`} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg font-medium whitespace-nowrap">Thẻ ghi nhớ</Link>
                 <Link to={`/learn/${set.id}`} className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg font-medium whitespace-nowrap">Học</Link>
                 <Link to={`/test/${set.id}`} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg font-medium whitespace-nowrap">Kiểm tra</Link>
                 <Link to={`/match/${set.id}`} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg font-medium whitespace-nowrap">Ghép thẻ</Link>
            </div>
        </div>

        {/* Question Card */}
        <div className="flex-1 flex flex-col items-center justify-start max-w-5xl mx-auto w-full">
            <div className="bg-white rounded-3xl shadow-xl border border-gray-200 w-full overflow-hidden flex flex-col md:flex-row min-h-[350px]">
                
                {/* Left: Definition */}
                <div className="flex-1 p-8 md:p-12 flex flex-col justify-center relative border-b md:border-b-0 md:border-r border-gray-100">
                    <div className="absolute top-6 left-6 text-sm font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                        Định nghĩa 
                        <button onClick={() => speak(currentQ.question, set.defLang || 'vi-VN')} className="hover:text-blue-600">
                            <Volume2 size={16} />
                        </button>
                    </div>
                    
                    <div className="text-2xl md:text-3xl text-gray-800 leading-relaxed font-medium mt-6">
                        {currentQ.question}
                    </div>
                </div>

                {/* Right: Image (if exists) */}
                {currentQ.image && (
                    <div className="flex-1 bg-gray-50 p-8 flex items-center justify-center">
                        <img src={currentQ.image} alt="Illustration" className="max-h-[300px] object-contain rounded-xl shadow-sm" />
                    </div>
                )}
            </div>

            {/* Answer Section */}
            <div className="w-full mt-8">
                {currentMode === 'mcq' ? (
                    <>
                        <div className="mb-4 text-sm font-bold text-gray-500 uppercase tracking-wider">Chọn thuật ngữ đúng</div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {currentQ.options.map((option, idx) => {
                        let statusClass = "border-gray-200 hover:border-blue-400 hover:bg-blue-50";
                        // Show result state
                        if (selectedAnswer) {
                            if (option === currentQ.correctAnswer) {
                                statusClass = "border-green-500 bg-green-50 text-green-700 font-bold";
                            } else if (option === userChoice) {
                                statusClass = "border-red-500 bg-red-50 text-red-700";
                            } else {
                                statusClass = "opacity-50 border-gray-100";
                            }
                        }

                        return (
                            <button
                                key={idx}
                                onClick={() => handleAnswer(option)}
                                disabled={!!selectedAnswer}
                                className={`p-6 rounded-xl border-2 text-left text-lg transition-all flex items-center gap-4 ${statusClass}`}
                            >
                                <span className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-sm font-bold text-gray-500">
                                    {idx + 1}
                                </span>
                                {option}
                            </button>
                        );
                    })}
                </div>
                    </>
                ) : (
                    /* Write Mode UI */
                    <>
                        <div className="mb-4 text-sm font-bold text-gray-500 uppercase tracking-wider">Đáp án của bạn</div>
                        <form onSubmit={handleWriteSubmit}>
                            <input 
                                type="text" 
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                disabled={!!selectedAnswer}
                                placeholder="Nhập thuật ngữ..."
                                className={`w-full p-4 rounded-xl border-2 text-lg outline-none transition-all shadow-sm ${
                                    selectedAnswer === 'correct' ? 'border-green-500 bg-green-50 text-green-700' :
                                    selectedAnswer === 'wrong' ? 'border-red-500 bg-red-50 text-red-700' :
                                    'border-gray-200 focus:border-blue-500 focus:bg-white bg-gray-50'
                                }`}
                                autoFocus
                            />
                        </form>
                        
                        {selectedAnswer === 'wrong' && (
                            <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-xl text-green-800 animate-in fade-in slide-in-from-top-2">
                                <div className="text-xs font-bold uppercase text-green-600 mb-1">Đáp án đúng</div>
                                <div className="text-xl font-bold">{currentQ.correctAnswer}</div>
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* Footer Actions */}
            <div className="w-full mt-6 flex justify-between items-center">
                 {currentMode === 'write' && !selectedAnswer ? (
                    <button 
                        onClick={toggleHint}
                        className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-lg font-medium text-sm transition flex items-center gap-2"
                    >
                        Hiển thị gợi ý
                        {hintLevel > 0 && (
                            <span className="font-mono bg-white px-2 rounded border border-gray-200 text-blue-600">
                                {currentQ.correctAnswer.substring(0, hintLevel)}...
                            </span>
                        )}
                    </button>
                 ) : (
                    <button className="p-2 text-gray-400 hover:text-red-500 transition">
                        <Flag size={20} />
                    </button>
                 )}

                 {selectedAnswer ? (
                     <button 
                        onClick={nextQuestion}
                        className="bg-blue-600 text-white px-8 py-3 rounded-full font-bold hover:bg-blue-700 transition flex items-center gap-2 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
                     >
                        Tiếp tục <ChevronRight size={20} />
                     </button>
                 ) : (
                     <div className="flex gap-4">
                        <button 
                            onClick={handleDontKnow}
                            className="text-gray-500 font-bold hover:text-gray-700 hover:underline px-4 py-2"
                        >
                            Bạn không biết?
                        </button>
                        {currentMode === 'write' && (
                            <button 
                                onClick={handleWriteSubmit}
                                className="bg-blue-100 text-blue-700 px-6 py-2 rounded-full font-bold hover:bg-blue-200 transition"
                            >
                                Trả lời
                            </button>
                        )}
                     </div>
                 )}
            </div>
        </div>
    </div>
  );
}

// 6. Test Mode
function TestMode({ sets, studyProgress = {}, onUpdateProgress, onBatchUpdateProgress }) {
  const { id } = useParams();
  const set = sets.find(s => s.id === id);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [wrongAnswers, setWrongAnswers] = useState([]); // Array of { question, userAnswer }
  const [voices, setVoices] = useState([]);
  const [showSettings, setShowSettings] = useState(false);
  const [selectedTermVoice, setSelectedTermVoice] = useState(null);
  const [selectedDefVoice, setSelectedDefVoice] = useState(null);

  const learnedIds = set ? (studyProgress[set.id] || []) : [];

  useEffect(() => {
    const loadVoices = () => {
      setVoices(window.speechSynthesis.getVoices());
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => { window.speechSynthesis.onvoiceschanged = null; };
  }, []);

  const speak = (text, lang) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      
      let currentVoices = voices;
      if (currentVoices.length === 0) {
        currentVoices = window.speechSynthesis.getVoices();
        if (currentVoices.length > 0) setVoices(currentVoices);
      }

      // Check for manual overrides first
      if (lang === (set.termLang || 'en-US') && selectedTermVoice) {
        const voice = currentVoices.find(v => v.name === selectedTermVoice);
        if (voice) {
            utterance.voice = voice;
            window.speechSynthesis.speak(utterance);
            return;
        }
      }

      if (lang === (set.defLang || 'vi-VN') && selectedDefVoice) {
        const voice = currentVoices.find(v => v.name === selectedDefVoice);
        if (voice) {
            utterance.voice = voice;
            window.speechSynthesis.speak(utterance);
            return;
        }
      }

      if (lang) {
        utterance.lang = lang;
        const targetLang = lang.replace('_', '-').toLowerCase();
        const langCode = targetLang.split('-')[0];

        // 1. Try exact match
        let matchingVoice = currentVoices.find(v => v.lang.replace('_', '-').toLowerCase() === targetLang);
        
        // 2. Try prefix match
        if (!matchingVoice) {
            matchingVoice = currentVoices.find(v => v.lang.replace('_', '-').toLowerCase().startsWith(langCode));
        }

        // 3. Try name match (robust fallback)
        if (!matchingVoice) {
            const keywords = {
                'vi': ['vietnamese', 'tiếng việt', 'an '],
                'en': ['english', 'tiếng anh', 'us', 'uk'],
                'ja': ['japanese', 'nhật', 'haruka', 'ichiro'],
                'ko': ['korean', 'hàn', 'heami'],
                'zh': ['chinese', 'trung', 'huihui', 'yaoyao'],
                'fr': ['french', 'pháp'],
                'es': ['spanish', 'tây ban nha'],
                'de': ['german', 'đức']
            };
            
            const searchTerms = keywords[langCode] || [];
            matchingVoice = currentVoices.find(v => 
                searchTerms.some(term => v.name.toLowerCase().includes(term))
            );
        }

        if (matchingVoice) utterance.voice = matchingVoice;
      }
      window.speechSynthesis.speak(utterance);
    }
  };

  useEffect(() => {
    if (set) {
      // Default languages for old sets or if not specified
      if (!set.termLang) set.termLang = 'en-US';
      if (!set.defLang) set.defLang = 'vi-VN';
    }
  }, [set]);

  useEffect(() => {
    if (set && set.cards) {
      // Generate questions: Mix of Multiple Choice (MC) and Written
      // For simplicity in this demo, we'll do 100% Multiple Choice
      const generatedQuestions = set.cards.map(card => {
        // Find 3 random distractors
        const otherCards = set.cards.filter(c => c.id !== card.id);
        const distractors = otherCards.sort(() => 0.5 - Math.random()).slice(0, 3).map(c => c.definition);
        const options = [...distractors, card.definition].sort(() => 0.5 - Math.random());
        
        return {
            id: card.id,
            term: card.term,
            correctAnswer: card.definition,
            image: card.image,
            options
          };
        });
      // Shuffle questions
      setQuestions(generatedQuestions.sort(() => 0.5 - Math.random()));
    }
  }, [set]);

  const handleSelectAnswer = (qId, answer) => {
    setAnswers(prev => ({ ...prev, [qId]: answer }));
  };

  const handleSubmit = () => {
    let correctCount = 0;
    const wrong = [];

    questions.forEach(q => {
      if (answers[q.id] === q.correctAnswer) {
        correctCount++;
      } else {
        wrong.push(q);
      }
    });

    setScore(correctCount);
    setWrongAnswers(wrong);
    setShowResult(true);

    if (correctCount === questions.length) {
      playGameSound('complete');
    } else {
      playGameSound('correct');
    }

    // Automatically unmark learned status for wrong answers
    if (onBatchUpdateProgress && wrong.length > 0) {
        const updates = [];
        wrong.forEach(q => {
            if (learnedIds.includes(q.id)) {
                updates.push({ cardId: q.id, isLearned: false });
            }
        });
        if (updates.length > 0) {
            onBatchUpdateProgress(set.id, updates);
        }
    } else if (onUpdateProgress && wrong.length > 0) {
        wrong.forEach(q => {
            if (learnedIds.includes(q.id)) {
                onUpdateProgress(set.id, q.id, false);
            }
        });
    }
  };

  const handleUnmarkLearned = (cardId) => {
    if (onUpdateProgress) {
        onUpdateProgress(set.id, cardId, false);
    }
  };

  if (!set) return <div>Not found</div>;

  return (
    <div className="p-8 max-w-3xl mx-auto relative">
      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold">Cài đặt giọng đọc</h3>
                    <button onClick={() => setShowSettings(false)} className="text-gray-500 hover:text-gray-700">
                        <X size={24} />
                    </button>
                </div>
                
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Giọng đọc Thuật ngữ ({set.termLang || 'en-US'})
                        </label>
                        <select 
                            value={selectedTermVoice || ''}
                            onChange={(e) => setSelectedTermVoice(e.target.value)}
                            className="w-full p-2 border rounded-lg bg-gray-50"
                        >
                            <option value="">Tự động (Mặc định)</option>
                            {voices.map(v => (
                                <option key={v.name} value={v.name}>
                                    {v.name} ({v.lang})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Giọng đọc Định nghĩa ({set.defLang || 'vi-VN'})
                        </label>
                        <select 
                            value={selectedDefVoice || ''}
                            onChange={(e) => setSelectedDefVoice(e.target.value)}
                            className="w-full p-2 border rounded-lg bg-gray-50"
                        >
                            <option value="">Tự động (Mặc định)</option>
                            {voices.map(v => (
                                <option key={v.name} value={v.name}>
                                    {v.name} ({v.lang})
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="mt-6 flex justify-end">
                    <button 
                        onClick={() => setShowSettings(false)}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700"
                    >
                        Đóng
                    </button>
                </div>
            </div>
        </div>
      )}

      <div className="mb-6">
        <Link to="/" className="text-gray-500 hover:text-gray-800 flex items-center gap-2 mb-4">
            <ChevronLeft size={20}/> Trở về
        </Link>
        <div className="flex justify-between items-center mb-4">
            <h1 className="text-3xl font-bold">{set.title}: Kiểm tra</h1>
            <button 
                onClick={() => setShowSettings(true)}
                className="p-2 text-gray-500 hover:bg-gray-100 rounded-full transition"
                title="Cài đặt giọng đọc"
            >
                <Settings size={24} />
            </button>
        </div>
        <div className="flex gap-4 border-b pb-4 overflow-x-auto">
             <Link to={`/study/${set.id}`} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg font-medium whitespace-nowrap">Thẻ ghi nhớ</Link>
             <Link to={`/learn/${set.id}`} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg font-medium whitespace-nowrap">Học</Link>
             <Link to={`/test/${set.id}`} className="px-4 py-2 bg-purple-100 text-purple-700 rounded-lg font-medium whitespace-nowrap">Kiểm tra</Link>
             <Link to={`/match/${set.id}`} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg font-medium whitespace-nowrap">Ghép thẻ</Link>
        </div>
      </div>

      {showResult ? (
        <div className="bg-white p-8 rounded-xl shadow">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold mb-4">Kết quả của bạn</h2>
            <div className="text-5xl font-bold text-purple-600 mb-4">
                {Math.round((score / questions.length) * 100)}%
            </div>
            <p className="text-gray-600 mb-6">Bạn trả lời đúng {score} / {questions.length} câu.</p>
            
            <div className="flex justify-center gap-4">
                <button 
                    onClick={() => window.location.reload()} 
                    className="bg-purple-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-purple-700"
                >
                    Làm bài kiểm tra mới
                </button>
            </div>
          </div>

          {wrongAnswers.length > 0 && (
            <div className="border-t pt-8">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-bold text-red-600">Các câu cần ôn lại ({wrongAnswers.length})</h3>
                    <div className="text-sm text-gray-500 italic">
                        Đã tự động đánh dấu là "Chưa thuộc"
                    </div>
                </div>
                
                <div className="space-y-4">
                    {wrongAnswers.map(q => {
                        // After automatic update, they are effectively unlearned, even if state update is pending in parent
                        // But since we want to show current status, and we just fired the update event,
                        // we can assume they are unlearned for the purpose of this display, or wait for re-render.
                        // However, since state update might be async, let's just show "Chưa thuộc" for all wrong answers
                        // to reflect the user's intent of "automatic update".
                        return (
                            <div key={q.id} className="p-4 bg-red-50 rounded-lg border border-red-100 flex justify-between items-center">
                                <div>
                                    <div className="font-bold text-lg mb-1">{q.term}</div>
                                    <div className="text-gray-600 text-sm">Đáp án đúng: <span className="font-medium text-gray-800">{q.correctAnswer}</span></div>
                                    <div className="text-red-500 text-sm">Bạn chọn: <span className="font-medium">{answers[q.id]}</span></div>
                                </div>
                                
                                <div className="text-sm text-gray-400 italic flex items-center gap-1">
                                    <CheckCircle size={16} />
                                    <span>Chưa thuộc</span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-8">
          {questions.map((q, idx) => (
            <div key={q.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <div className="flex justify-between items-center mb-4">
                <span className="font-bold text-gray-400">{idx + 1}</span>
                <button 
                  onClick={() => speak(q.term, set.termLang || 'en-US')}
                  className="text-gray-400 hover:text-purple-600 transition"
                  title="Nghe thuật ngữ"
                >
                  <Volume2 size={20} />
                </button>
              </div>
              <div className="flex flex-col items-center mb-6">
                {q.image && (
                  <img src={q.image} alt="Illustration" className="max-h-48 rounded-lg mb-4 object-contain shadow-sm" />
                )}
                <p className="text-2xl font-medium text-center">{q.term}</p>
              </div>
              
              <div className="grid grid-cols-1 gap-3">
                {q.options.map((option, optIdx) => (
                  <div key={optIdx} className="relative">
                    <button
                      onClick={() => handleSelectAnswer(q.id, option)}
                      className={`w-full p-4 pr-12 text-left rounded-lg border-2 transition-all ${
                        answers[q.id] === option 
                          ? 'border-purple-600 bg-purple-50 text-purple-900' 
                          : 'border-gray-100 hover:border-purple-200 hover:bg-gray-50'
                      }`}
                    >
                      {option}
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); speak(option, set.defLang || 'vi-VN'); }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-gray-400 hover:text-purple-600 transition"
                      title="Nghe định nghĩa"
                    >
                      <Volume2 size={18} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}

          <button 
            onClick={handleSubmit}
            className="w-full bg-purple-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-purple-700 transition"
          >
            Nộp bài
          </button>
        </div>
      )}
    </div>
  );
}

// 7. Match Mode (Game)
function MatchMode({ sets }) {
  const { id } = useParams();
  const set = sets.find(s => s.id === id);
  const [items, setItems] = useState([]);
  const [selected, setSelected] = useState([]);
  const [matched, setMatched] = useState([]);
  const [gameWon, setGameWon] = useState(false);
  const [time, setTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    let interval;
    if (isPlaying && !gameWon) {
      interval = setInterval(() => setTime(t => t + 0.1), 100);
    }
    return () => clearInterval(interval);
  }, [isPlaying, gameWon]);

  const startGame = () => {
    if (!set) return;
    // Take up to 6 pairs to fit on screen
    const gameCards = set.cards.slice(0, 6);
    
    // Create items for terms and definitions
    const gameItems = [
      ...gameCards.map(c => ({ id: c.id, content: c.term, type: 'term', pairId: c.id })),
      ...gameCards.map(c => ({ id: c.id + '_def', content: c.definition, type: 'def', pairId: c.id }))
    ];

    // Shuffle
    setItems(gameItems.sort(() => 0.5 - Math.random()));
    setMatched([]);
    setSelected([]);
    setGameWon(false);
    setTime(0);
    setIsPlaying(true);
  };

  useEffect(() => {
    if (set) startGame();
  }, [set]);

  const handleItemClick = (item) => {
    if (matched.includes(item.id) || selected.includes(item)) return;

    const newSelected = [...selected, item];
    setSelected(newSelected);

    if (newSelected.length === 2) {
      const [first, second] = newSelected;
      if (first.pairId === second.pairId) {
        // Match!
        playGameSound('correct');
        setMatched(prev => [...prev, first.id, second.id]);
        setSelected([]);
        
        // Check win
        if (matched.length + 2 === items.length) {
          playGameSound('complete');
          setGameWon(true);
        }
      } else {
        // No match, clear after short delay
        playGameSound('wrong');
        setTimeout(() => setSelected([]), 500);
      }
    }
  };

  if (!set) return <div>Not found</div>;

  return (
    <div className="p-8 max-w-5xl mx-auto h-screen flex flex-col">
      <div className="mb-6 flex justify-between items-start">
        <div>
          <Link to="/" className="text-gray-500 hover:text-gray-800 flex items-center gap-2 mb-4">
              <ChevronLeft size={20}/> Trở về
          </Link>
          <h1 className="text-3xl font-bold">{set.title}: Ghép thẻ</h1>
        </div>
        <div className="text-right">
          <div className="text-3xl font-mono font-bold text-yellow-600">{time.toFixed(1)}s</div>
          <button onClick={startGame} className="text-sm text-gray-500 hover:text-blue-600 underline">Chơi lại</button>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex gap-4 border-b pb-4 mb-6 overflow-x-auto">
             <Link to={`/study/${set.id}`} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg font-medium whitespace-nowrap">Thẻ ghi nhớ</Link>
             <Link to={`/learn/${set.id}`} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg font-medium whitespace-nowrap">Học</Link>
             <Link to={`/test/${set.id}`} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg font-medium whitespace-nowrap">Kiểm tra</Link>
             <Link to={`/match/${set.id}`} className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg font-medium whitespace-nowrap">Ghép thẻ</Link>
      </div>

      {gameWon ? (
        <div className="flex-1 flex flex-col items-center justify-center bg-white rounded-xl shadow-lg border border-yellow-100 p-10 text-center">
          <div className="text-6xl mb-4">🏆</div>
          <h2 className="text-3xl font-bold text-gray-800 mb-2">Tuyệt vời!</h2>
          <p className="text-xl text-gray-600 mb-8">Bạn đã hoàn thành trong <span className="font-bold text-yellow-600">{time.toFixed(1)} giây</span></p>
          <button 
            onClick={startGame}
            className="bg-yellow-500 text-white px-8 py-3 rounded-xl font-bold text-lg hover:bg-yellow-600 shadow-lg hover:shadow-xl transition transform hover:-translate-y-1"
          >
            Chơi lại
          </button>
        </div>
      ) : (
        <div className="flex-1 grid grid-cols-3 md:grid-cols-4 gap-4 auto-rows-fr">
          {items.map(item => {
            const isSelected = selected.includes(item);
            const isMatched = matched.includes(item.id);
            const isWrong = selected.length === 2 && isSelected && selected[0].pairId !== selected[1].pairId;

            if (isMatched) return <div key={item.id} className="invisible"></div>;

            return (
              <button
                key={item.id}
                onClick={() => handleItemClick(item)}
                className={cn(
                  "p-6 rounded-xl border-2 font-medium text-lg transition-all transform duration-200 flex items-center justify-center text-center shadow-sm",
                  isSelected ? "border-blue-500 bg-blue-50 scale-105 z-10" : "border-gray-200 bg-white hover:border-gray-300 hover:shadow-md",
                  isWrong && "border-red-500 bg-red-50 animate-shake"
                )}
              >
                {item.content}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

// --- Sound Helper ---
const playNotificationSound = () => {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    // Pleasant "Ding" sound (Bell-like)
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime); // A5
    
    // Envelope: Sharp attack, slow exponential decay
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.3, ctx.currentTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.5);

    osc.start();
    osc.stop(ctx.currentTime + 1.5);
  } catch (e) {
    console.error("Audio play failed", e);
  }
};

// --- Main App Component ---
function App() {
  const [sets, setSets] = useState([]);
  const [folders, setFolders] = useState([]);
  const [studyProgress, setStudyProgress] = useState({}); // { setId: [learnedCardIds] }
  const [streak, setStreak] = useState(0);
  const [reminderTime, setReminderTime] = useState('');
  const [reminderMessage, setReminderMessage] = useState('');
  
  // Ref to track if the alarm is currently active (ringing)
  const alarmActiveRef = useRef(false);

  useEffect(() => {
    try {
      // Initialize data
      let currentSets = getSets();
      if (!Array.isArray(currentSets)) currentSets = [];
      
      let currentFolders = getFolders();
      if (!Array.isArray(currentFolders)) currentFolders = [];

      const toeicInitialized = localStorage.getItem('flashcard_toeic_v6_initialized');

      if (!toeicInitialized) {
        console.log("Initializing TOEIC v6 data...");
        // Clean up old TOEIC data (v1-v5)
        currentSets = currentSets.filter(s => 
          s && s.title && 
          !s.title.startsWith("TOEIC Day") && 
          !s.title.startsWith("TOEIC New Format")
        );
        currentFolders = currentFolders.filter(f => 
          f && f.title && 
          !f.title.includes("Luyện thi TOEIC")
        );
        
        // Add fresh TOEIC data (v6 - with IPA)
        if (Array.isArray(TOEIC_SETS) && TOEIC_FOLDER) {
            currentSets = [...currentSets, ...TOEIC_SETS];
            currentFolders = [...currentFolders, TOEIC_FOLDER];
            
            saveSets(currentSets);
            saveFolders(currentFolders);

            localStorage.setItem('flashcard_toeic_v6_initialized', 'true');
            console.log("TOEIC v6 data initialized successfully.");
        } else {
            console.error("TOEIC data is missing or invalid", { TOEIC_SETS, TOEIC_FOLDER });
        }
      }

      const hsk1Initialized = localStorage.getItem('flashcard_hsk1_v3_initialized');

      if (!hsk1Initialized) {
        console.log("Initializing HSK 1 v3 data...");
        // Cleanup old HSK 1 data (v1 and v2)
        currentSets = currentSets.filter(s => 
          s && s.title && !s.title.startsWith("HSK 1:")
        );
        currentFolders = currentFolders.filter(f => 
          f && f.title && !f.title.includes("Luyện thi HSK 1")
        );

        // Add fresh HSK 1 data
        if (Array.isArray(HSK1_SETS) && HSK1_FOLDER) {
            currentSets = [...currentSets, ...HSK1_SETS];
            currentFolders = [...currentFolders, HSK1_FOLDER];
            
            saveSets(currentSets);
            saveFolders(currentFolders);

            localStorage.setItem('flashcard_hsk1_v3_initialized', 'true');
            console.log("HSK 1 v3 data initialized successfully.");
        } else {
            console.error("HSK 1 data is missing or invalid", { HSK1_SETS, HSK1_FOLDER });
        }
      }

      const hsk2Initialized = localStorage.getItem('flashcard_hsk2_v2_initialized');

      if (!hsk2Initialized) {
        console.log("Initializing HSK 2 v2 data...");
        // Cleanup old HSK 2 data (v1)
        currentSets = currentSets.filter(s => 
          s && s.title && !s.title.startsWith("HSK 2:")
        );
        currentFolders = currentFolders.filter(f => 
          f && f.title && !f.title.includes("Luyện thi HSK 2")
        );

        // Add fresh HSK 2 data (v2 - Full ~160 words)
        if (Array.isArray(HSK2_SETS) && HSK2_FOLDER) {
            currentSets = [...currentSets, ...HSK2_SETS];
            currentFolders = [...currentFolders, HSK2_FOLDER];
            
            saveSets(currentSets);
            saveFolders(currentFolders);

            localStorage.setItem('flashcard_hsk2_v2_initialized', 'true');
            // Remove old v1 key if exists
            localStorage.removeItem('flashcard_hsk2_v1_initialized');
            console.log("HSK 2 v2 data initialized successfully.");
        } else {
            console.error("HSK 2 data is missing or invalid", { HSK2_SETS, HSK2_FOLDER });
        }
      }

      setSets(currentSets);
      setFolders(currentFolders);
    } catch (err) {
      console.error("Critical error during app initialization:", err);
      // Attempt to recover by resetting to empty state or default data if needed
      setSets(TOEIC_SETS || []);
      setFolders(TOEIC_FOLDER ? [TOEIC_FOLDER] : []);
    }
    
    // Load progress
    const savedProgress = localStorage.getItem('flashcard_progress');
    if (savedProgress) {
      try {
        setStudyProgress(JSON.parse(savedProgress));
      } catch (e) {
        console.error("Error parsing progress", e);
      }
    }

    // Load reminder
    const savedReminder = localStorage.getItem('flashcard_reminder');
    if (savedReminder) {
        setReminderTime(savedReminder);
    }

    // Load reminder message
    const savedMessage = localStorage.getItem('flashcard_reminder_message');
    if (savedMessage) {
        setReminderMessage(savedMessage);
    }
    
    // Request notification permission on load if reminder is set
    if (savedReminder && Notification.permission !== 'granted') {
        Notification.requestPermission();
    }

    // Stop alarm when window gains focus
    const handleFocus = () => {
        alarmActiveRef.current = false;
    };
    window.addEventListener('focus', handleFocus);

    // Check for reminder every 5 seconds (more frequent to catch the exact minute)
    const interval = setInterval(() => {
        const currentReminder = localStorage.getItem('flashcard_reminder');
        const currentMessage = localStorage.getItem('flashcard_reminder_message') || "Hãy dành chút thời gian để ôn tập từ vựng nhé!";
        
        if (currentReminder) {
            const now = new Date();
            const currentTime = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');
            
            // Create a unique key for this specific reminder time (Date + Time)
            // This allows notifications to fire again if the user changes the time to a later slot in the same day
            const today = now.toDateString();
            const notificationKey = `${today}-${currentTime}`;
            const lastNotifiedKey = localStorage.getItem('flashcard_last_notified_key');
            
            if (currentTime === currentReminder) {
                // 1. Visual Notification (trigger once per minute/slot)
                if (lastNotifiedKey !== notificationKey) {
                    if (Notification.permission === 'granted') {
                        // Start alarm
                        alarmActiveRef.current = true;

                        const notification = new Notification("Đến giờ học rồi! 🎓", {
                            body: currentMessage,
                            icon: "/favicon.ico", 
                            requireInteraction: true // Keep notification until user interacts
                        });
                        
                        notification.onclick = function() {
                            window.focus();
                            this.close();
                            alarmActiveRef.current = false; // Stop alarm on click
                        };

                        localStorage.setItem('flashcard_last_notified_key', notificationKey);
                    }
                }

                // 2. Sound (repeat every 5s if alarm is active)
                if (alarmActiveRef.current) {
                    playNotificationSound();
                }
            } else {
                // Time passed, ensure alarm is off
                alarmActiveRef.current = false;
            }
        }
    }, 5000); // Check every 5 seconds

    // Load and check Streak
    const checkStreak = () => {
      const storedStreak = JSON.parse(localStorage.getItem('flashcard_streak')) || { count: 0, lastDate: null };
      const today = new Date().toDateString(); // "Tue Feb 11 2026" - Local date string

      if (storedStreak.lastDate === today) {
        // Already counted today
        setStreak(storedStreak.count);
      } else if (storedStreak.lastDate) {
        const lastDate = new Date(storedStreak.lastDate);
        const currentDate = new Date(today);
        const diffTime = Math.abs(currentDate - lastDate);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 

        if (diffDays === 1) {
            // Consecutive day
            const newCount = storedStreak.count + 1;
            setStreak(newCount);
            localStorage.setItem('flashcard_streak', JSON.stringify({ count: newCount, lastDate: today }));
        } else {
            // Streak broken
            setStreak(1);
            localStorage.setItem('flashcard_streak', JSON.stringify({ count: 1, lastDate: today }));
        }
      } else {
        // First time
        setStreak(1);
        localStorage.setItem('flashcard_streak', JSON.stringify({ count: 1, lastDate: today }));
      }
    };
    checkStreak();

    return () => clearInterval(interval);
  }, []);

  const handleSaveReminder = (time, message) => {
    setReminderTime(time);
    localStorage.setItem('flashcard_reminder', time);
    
    setReminderMessage(message);
    localStorage.setItem('flashcard_reminder_message', message);

    if (!time) {
        localStorage.removeItem('flashcard_last_notified_key');
    }
  };

  const handleUpdateProgress = (setId, cardId, isLearned) => {
    setStudyProgress(prev => {
      const setProgress = prev[setId] || [];
      let newSetProgress;
      
      if (isLearned) {
        if (!setProgress.includes(cardId)) {
          newSetProgress = [...setProgress, cardId];
        } else {
          newSetProgress = setProgress;
        }
      } else {
        newSetProgress = setProgress.filter(id => id !== cardId);
      }
      
      const newProgress = { ...prev, [setId]: newSetProgress };
      localStorage.setItem('flashcard_progress', JSON.stringify(newProgress));
      return newProgress;
    });
  };

  const handleBatchUpdateProgress = (setId, updates) => {
    setStudyProgress(prev => {
      const setProgress = prev[setId] || [];
      let newSetProgress = [...setProgress];
      
      updates.forEach(({ cardId, isLearned }) => {
        if (isLearned) {
          if (!newSetProgress.includes(cardId)) {
            newSetProgress.push(cardId);
          }
        } else {
          newSetProgress = newSetProgress.filter(id => id !== cardId);
        }
      });
      
      const newProgress = { ...prev, [setId]: newSetProgress };
      localStorage.setItem('flashcard_progress', JSON.stringify(newProgress));
      return newProgress;
    });
  };

  const handleSaveSet = (newSet) => {
    let updatedSets;
    const exists = sets.find(s => s.id === newSet.id);
    if (exists) {
      updatedSets = sets.map(s => s.id === newSet.id ? newSet : s);
    } else {
      updatedSets = [...sets, newSet];
    }
    setSets(updatedSets);
    saveSets(updatedSets);
  };

  const handleDeleteSet = (id) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa học phần này?')) {
      const updatedSets = sets.filter(s => s.id !== id);
      setSets(updatedSets);
      saveSets(updatedSets);

      // Remove from folders as well
      const updatedFolders = folders.map(f => {
        const currentSetIds = Array.isArray(f.setIds) ? f.setIds : [];
        // Only update if the set is actually in the folder
        if (currentSetIds.includes(id)) {
          return {
            ...f,
            setIds: currentSetIds.filter(sid => sid !== id)
          };
        }
        return f;
      });
      setFolders(updatedFolders);
      saveFolders(updatedFolders);
    }
  };

  const handleSaveFolder = (newFolder) => {
    let updatedFolders;
    const exists = folders.find(f => f.id === newFolder.id);
    if (exists) {
      updatedFolders = folders.map(f => f.id === newFolder.id ? newFolder : f);
    } else {
      updatedFolders = [...folders, newFolder];
    }
    setFolders(updatedFolders);
    saveFolders(updatedFolders);
  };

  const handleDeleteFolder = (id) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa thư mục này? (Các học phần bên trong sẽ KHÔNG bị xóa)')) {
      const updatedFolders = folders.filter(f => f.id !== id);
      setFolders(updatedFolders);
      saveFolders(updatedFolders);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 font-sans">
      <Routes>
        <Route path="/" element={<Dashboard sets={sets} folders={folders} onDeleteSet={handleDeleteSet} onDeleteFolder={handleDeleteFolder} studyProgress={studyProgress} streak={streak} onSaveReminder={handleSaveReminder} reminderTime={reminderTime} reminderMessage={reminderMessage} playSound={playNotificationSound} />} />
        <Route path="/create" element={<SetEditor onSave={handleSaveSet} sets={sets} />} />
        <Route path="/edit/:id" element={<SetEditor isEdit={true} onSave={handleSaveSet} sets={sets} />} />
        <Route path="/create-folder" element={<FolderEditor onSave={handleSaveFolder} folders={folders} sets={sets} />} />
        <Route path="/edit-folder/:id" element={<FolderEditor isEdit={true} onSave={handleSaveFolder} folders={folders} sets={sets} />} />
        <Route path="/folder/:id" element={<FolderDetail folders={folders} sets={sets} onUpdateFolder={handleSaveFolder} />} />
        <Route path="/study/:id" element={<StudyMode sets={sets} studyProgress={studyProgress} onUpdateProgress={handleUpdateProgress} />} />
        <Route path="/learn/:id" element={<LearnMode sets={sets} studyProgress={studyProgress} onUpdateProgress={handleUpdateProgress} />} />
        <Route path="/test/:id" element={<TestMode sets={sets} studyProgress={studyProgress} onUpdateProgress={handleUpdateProgress} onBatchUpdateProgress={handleBatchUpdateProgress} />} />
        <Route path="/match/:id" element={<MatchMode sets={sets} />} />
      </Routes>
    </div>
  );
}

export default App;
