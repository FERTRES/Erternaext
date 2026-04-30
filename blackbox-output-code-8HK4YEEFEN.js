const SUPABASE_URL = 'https://wefmaebbauooxrtngsuh.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndlZm1hZWJiYXVvb3hydG5nc3VoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc0NTM4NTgsImV4cCI6MjA5MzAyOTg1OH0._MgdSdBtbwqWRetLW_G4O2VcGUGY0oRGKVpSyrA8uAg';

const supabase = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

let isAdminLoggedIn = false;

// Admin credentials
const ADMIN_CREDENTIALS = {
    username: 'Derty-Zaax',
    password: '52aj7wh2hw772@'
};

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    loadPrompts();
    initEventListeners();
});

function initEventListeners() {
    // Admin login modal
    document.getElementById('adminBtn').addEventListener('click', () => {
        document.getElementById('adminModal').classList.remove('hidden');
    });

    document.getElementById('closeAdminModal').addEventListener('click', () => {
        document.getElementById('adminModal').classList.add('hidden');
    });

    // Login form
    document.getElementById('loginForm').addEventListener('submit', handleLogin);

    // Add prompt form
    document.getElementById('addPromptForm').addEventListener('submit', handleAddPrompt);

    // Logout
    document.getElementById('logoutBtn').addEventListener('click', handleLogout);
}

async function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
        isAdminLoggedIn = true;
        document.getElementById('adminPanel').classList.remove('hidden');
        document.getElementById('adminModal').classList.add('hidden');
        document.getElementById('username').value = '';
        document.getElementById('password').value = '';
        showNotification('Login berhasil! Selamat datang Admin.', 'success');
    } else {
        showNotification('Username atau password salah!', 'error');
    }
}

async function handleAddPrompt(e) {
    e.preventDefault();
    
    const title = document.getElementById('promptTitle').value;
    const content = document.getElementById('promptContent').value;

    const { error } = await supabase
        .from('jailbreak_prompts')
        .insert([{ title, content, category: 'jailbreak', created_at: new Date().toISOString() }]);

    if (error) {
        showNotification('Error menambah prompt: ' + error.message, 'error');
    } else {
        document.getElementById('addPromptForm').reset();
        loadPrompts();
        showNotification('Prompt berhasil ditambahkan!', 'success');
    }
}

async function handleLogout() {
    isAdminLoggedIn = false;
    document.getElementById('adminPanel').classList.add('hidden');
    showNotification('Logout berhasil!', 'success');
}

async function loadPrompts() {
    const { data, error } = await supabase
        .from('jailbreak_prompts')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error loading prompts:', error);
        showNotification('Error memuat prompts', 'error');
        return;
    }

    document.getElementById('totalPrompts').textContent = data.length;
    renderPrompts(data);
}

function renderPrompts(prompts) {
    const container = document.getElementById('promptsList');
    container.innerHTML = '';

    prompts.forEach(prompt => {
        const promptCard = createPromptCard(prompt);
        container.appendChild(promptCard);
    });
}

function createPromptCard(prompt) {
    const card = document.createElement('div');
    card.className = 'glass-effect rounded-2xl p-6 hover:scale-105 transition-all duration-300 glow-orange hover:glow-red cursor-pointer group';
    card.innerHTML = `
        <div class="flex justify-between items-start mb-4">
            <h3 class="font-bold text-xl text-white group-hover:text-orange-300 transition-colors line-clamp-1">${prompt.title}</h3>
            <div class="flex space-x-2 opacity-0 group-hover:opacity-100 transition-all">
                <button onclick="copyPrompt('${prompt.content.replace(/'/g, "\\'")}')" class="p-2 text-orange-400 hover:text-orange-300 transition-colors" title="Copy">
                    <i class="fas fa-copy"></i>
                </button>
                ${isAdminLoggedIn ? `
                <button onclick="deletePrompt('${prompt.id}')" class="p-2 text-red-400 hover:text-red-300 transition-colors" title="Delete">
                    <i class="fas fa-trash"></i>
                </button>
                ` : ''}
            </div>
        </div>
        <div class="relative">
            <p class="text-sm text-gray-200 line-clamp-4 mb-4">${prompt.content}</p>
            <div class="absolute bottom-0 right-0 bg-gradient-to-t from-black/50 to-transparent h-12 w-24"></div>
        </div>
        <div class="flex items-center justify-between mt-4 pt-4 border-t border-white/20">
            <span class="text-xs text-orange-300 bg-orange-500/20 px-3 py-1 rounded-full">${prompt.category}</span>
            <span class="text-xs text-gray-400">${new Date(prompt.created_at).toLocaleDateString('id-ID')}</span>
        </div>
    `;
    return card;
}

async function deletePrompt(id) {
    if (!confirm('Yakin ingin menghapus prompt ini?')) return;

    const { error } = await supabase
        .from('jailbreak_prompts')
        .delete()
        .eq('id', id);

    if (error) {
        showNotification('Error menghapus prompt', 'error');
    } else {
        loadPrompts();
        showNotification('Prompt berhasil dihapus!', 'success');
    }
}

function copyPrompt(content) {
    navigator.clipboard.writeText(content).then(() => {
        showNotification('Prompt berhasil dicopy!', 'success');
    });
}

function showNotification(message, type = 'info') {
    // Create notification
    const notification = document.createElement('div');
    notification.className = `fixed top-20 right-6 z-50 p-4 rounded-2xl shadow-2xl transform translate-x-full transition-all duration-300 glass-effect ${
        type === 'success' ? 'glow-orange text-orange-100' :
        type === 'error' ? 'glow-red text-red-100' : 'glow-orange text-orange-100'
    }`;
    notification.innerHTML = `
        <div class="flex items-center space-x-3">
            <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-triangle'}"></i>
            <span>${message}</span>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => notification.classList.remove('translate-x-full'), 100);
    
    // Auto remove
    setTimeout(() => {
        notification.classList.add('translate-x-full');
        setTimeout(() => document.body.removeChild(notification), 300);
    }, 3000);
}