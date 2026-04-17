// Simplified state object
const state = {
    files: [], activeFileId: null, editor: null,
    settings: { fontSize: 14, tabSize: 4, wordWrap: true },
    nextFileId: 1
};

// DOM elements
const $ = id => document.getElementById(id);

// Templates
const templates = {
    html: `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Page</title></head><body><h1>Hello ðŸš€</h1><p>Edit me!</p></body></html>`,
    js: `console.log('Hello, CodeForge!');\nconst x = [1,2,3];\nconsole.log(x);`
};

// Utility functions
function getLang(filename) {
    const ext = filename.split('.').pop().toLowerCase();
    const map = {html: 'htmlmixed', css: 'css', js: 'javascript', py: 'python'};
    return map[ext] || 'null';
}

function getIcon(filename) {
    const icons = {html: 'ðŸŒ', css: 'ðŸŽ¨', js: 'âš¡', py: 'ðŸ'};
    return icons[filename.split('.').pop().toLowerCase()] || 'ðŸ“„';
}

function toast(msg) {
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = msg;
    document.getElementById('toastContainer')?.appendChild(t);
    setTimeout(() => {t.style.opacity = '0'; setTimeout(() => t.remove(), 300);}, 3000);
}

// File operations
function createFile(name, content = '', activate = true) {
    const id = state.nextFileId++;
    const file = {id, name, lang: getLang(name), content};
    state.files.push(file);
    renderTabs();
    if(activate) activateFile(id);
    return file;
}

function deleteFile(id) {
    state.files = state.files.filter(f => f.id !== id);
    if(state.activeFileId === id) {
        state.activeFileId = null;
        if(state.files.length > 0) activateFile(state.files[0].id);
    }
    renderTabs();
    saveToLS();
}

function activateFile(id) {
    const file = state.files.find(f => f.id === id);
    if(!file) return;
    state.activeFileId = id;
    if(state.editor) state.editor.setValue(file.content);
    renderTabs();
    updateUI();
    document.getElementById('welcomeScreen')?.classList.add('hidden');
}

// Tab rendering
function renderTabs() {
    const tabsBar = document.getElementById('tabsBar');
    if(!tabsBar) return;
    const existing = tabsBar.querySelectorAll('.tab');
    existing.forEach(t => t.remove());
    
    state.files.forEach(file => {
        const tab = document.createElement('div');
        tab.className = `tab${file.id === state.activeFileId ? ' active' : ''}`;
        tab.innerHTML = `${getIcon(file.name)} ${file.name} <span class="tab-close">âœ•</span>`;
        tab.addEventListener('click', () => activateFile(file.id));
        tab.querySelector('.tab-close').addEventListener('click', (e) => {
            e.stopPropagation();
            deleteFile(file.id);
        });
        tabsBar.insertBefore(tab, document.getElementById('newFileBtn'));
    });
}

// Update UI
function updateUI() {
    const f = state.files.find(f => f.id === state.activeFileId);
    if(!f) return;
    const langStatus = document.getElementById('langStatus');
    if(langStatus) langStatus.textContent = `${getIcon(f.name)} ${f.lang}`;
    const fileStatus = document.getElementById('fileStatus');
    if(fileStatus) fileStatus.textContent = `Open: ${f.name}`;
}

// Events
function initEvents() {
    document.getElementById('newFileBtn')?.addEventListener('click', () => {
        const name = prompt('File name:', 'untitled.js');
        if(name) createFile(name);
    });
    
    document.getElementById('runBtn')?.addEventListener('click', () => {
        const f = state.files.find(f => f.id === state.activeFileId);
        if(f && f.lang === 'javascript' && state.editor) {
            const code = state.editor.getValue();
            console.log('Running:', code);
            try { eval(code); } catch(e) { console.error(e.message); }
        }
    });
    
    document.getElementById('zenBtn')?.addEventListener('click', () => {
        document.getElementById('app')?.classList.toggle('zen-mode');
    });
    
    document.getElementById('getStartedBtn')?.addEventListener('click', () => {
        createFile('index.html', templates.html);
        document.getElementById('welcomeScreen')?.classList.add('hidden');
    });
    
    document.getElementById('loadExampleBtn')?.addEventListener('click', () => {
        createFile('example.js', templates.js);
        document.getElementById('welcomeScreen')?.classList.add('hidden');
    });
    
    document.addEventListener('keydown', e => {
        if(e.ctrlKey && e.key === 's') { e.preventDefault(); saveToLS(); toast('Saved!'); }
        if(e.key === 'F11') { e.preventDefault(); document.getElementById('app')?.classList.toggle('zen-mode'); }
    });
}

// Storage
function saveToLS() {
    const data = state.files.map(f => ({name: f.name, lang: f.lang, content: state.editor && f.id === state.activeFileId ? state.editor.getValue() : f.content}));
    localStorage.setItem('codeforge_files', JSON.stringify(data));
}

function loadFromLS() {
    try {
        const d = JSON.parse(localStorage.getItem('codeforge_files'));
        if(d && d.length > 0) {
            d.forEach(f => createFile(f.name, f.content, false));
            if(state.files.length > 0) activateFile(state.files[0].id);
            return true;
        }
    } catch(e) {}
    return false;
}

// Initialize
function init() {
    // Hide loading screen after 1 second
    setTimeout(() => {
        const loading = document.getElementById('loadingScreen');
        if(loading) {
            loading.style.display = 'none';
            loading.style.pointerEvents = 'none';
        }
    }, 1000);
    
    const textarea = document.createElement('textarea');
    const container = document.getElementById('editorContainer');
    if(container) container.appendChild(textarea);
    
    state.editor = CodeMirror.fromTextArea(textarea, {
        lineNumbers: true, mode: 'javascript', theme: 'material-darker',
        indentUnit: 4, tabSize: 4, lineWrapping: true, styleActiveLine: true
    });
    
    state.editor.on('change', () => {
        const f = state.files.find(f => f.id === state.activeFileId);
        if(f) f.content = state.editor.getValue();
    });
    
    initEvents();
    const loaded = loadFromLS();
    if(!loaded) {
        document.getElementById('welcomeScreen')?.classList.remove('hidden');
    }
    
    setTimeout(() => {
        state.editor.refresh();
    }, 300);
    
    setInterval(saveToLS, 20000);
}

document.addEventListener('DOMContentLoaded', init);

