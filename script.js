let currentUser = null;
let projects = [];
let currentProjectId = null;
let currentFileId = null;

const codeSnippets = {
    html: [
        {
            name: 'Basic HTML Template',
            code: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Document</title>
</head>
<body>
    
</body>
</html>`
        },
        {
            name: 'Form Template',
            code: `<form action="" method="post">
    <label for="name">Name:</label>
    <input type="text" id="name" name="name" required>
    
    <label for="email">Email:</label>
    <input type="email" id="email" name="email" required>
    
    <button type="submit">Submit</button>
</form>`
        },
        {
            name: 'Navigation Bar',
            code: `<nav>
    <ul>
        <li><a href="#home">Home</a></li>
        <li><a href="#about">About</a></li>
        <li><a href="#contact">Contact</a></li>
    </ul>
</nav>`
        }
    ],
    css: [
        {
            name: 'Flexbox Center',
            code: `.container {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 100vh;
}`
        },
        {
            name: 'Grid Layout',
            code: `.grid-container {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 20px;
}`
        },
        {
            name: 'Button Style',
            code: `.btn {
    padding: 10px 20px;
    background-color: #5645ee;
    color: white;
    border: none;
    border-radius: 5px;
    cursor: pointer;
    transition: all 0.3s ease;
}

.btn:hover {
    background-color: #6d5afa;
    transform: translateY(-2px);
}`
        }
    ],
    javascript: [
        {
            name: 'Event Listener',
            code: `document.addEventListener('DOMContentLoaded', function() {
    // Your code here
});`
        },
        {
            name: 'Fetch API',
            code: `fetch('https://api.example.com/data')
    .then(response => response.json())
    .then(data => console.log(data))
    .catch(error => console.error('Error:', error));`
        },
        {
            name: 'Array Methods',
            code: `const numbers = [1, 2, 3, 4, 5];

// Map
const doubled = numbers.map(num => num * 2);

// Filter
const evens = numbers.filter(num => num % 2 === 0);

// Reduce
const sum = numbers.reduce((acc, num) => acc + num, 0);`
        }
    ]
};

window.addEventListener('DOMContentLoaded', function() {
    loadUserData();
    initializeNavigation();
    updateLineNumbers();
    setupKeyboardShortcuts();
    loadTheme();
});

function toggleTheme() {
    const body = document.body;
    const currentTheme = body.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    body.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    
    const themeIcon = document.querySelector('.theme-icon');
    themeIcon.textContent = newTheme === 'dark' ? '🌙' : '☀️';
}

function loadTheme() {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    document.body.setAttribute('data-theme', savedTheme);
    
    const themeIcon = document.querySelector('.theme-icon');
    themeIcon.textContent = savedTheme === 'dark' ? '🌙' : '☀️';
}

function setupKeyboardShortcuts() {
    document.addEventListener('keydown', function(e) {
        if ((e.ctrlKey || e.metaKey) && e.key === 's') {
            e.preventDefault();
            saveCurrentFileContent();
            showNotification('File saved successfully!');
        }
        
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            runProject();
        }
        
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            showShortcutsModal();
        }
        
        if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
            e.preventDefault();
            createNewProject();
        }
        
        if ((e.ctrlKey || e.metaKey) && e.key === 'e') {
            e.preventDefault();
            exportProject();
        }
        
        if ((e.ctrlKey || e.metaKey) && e.key === 'b') {
            e.preventDefault();
            formatCode();
        }
        
        if ((e.ctrlKey || e.metaKey) && e.key === 'l') {
            e.preventDefault();
            toggleTheme();
        }
        
        if ((e.ctrlKey || e.metaKey) && e.key === '/') {
            e.preventDefault();
            toggleComment();
        }
    });
}

function showNotification(message) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background-color: #5645ee;
        color: white;
        padding: 1rem 2rem;
        border-radius: 8px;
        box-shadow: 0 5px 20px rgba(86, 69, 238, 0.4);
        z-index: 3000;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 2000);
}

function showShortcutsModal() {
    document.getElementById('shortcutsModal').style.display = 'block';
}

function closeShortcutsModal() {
    document.getElementById('shortcutsModal').style.display = 'none';
}

function showSnippetsModal() {
    document.getElementById('snippetsModal').style.display = 'block';
    filterSnippets('html');
}

function closeSnippetsModal() {
    document.getElementById('snippetsModal').style.display = 'none';
}

function filterSnippets(language) {
    document.querySelectorAll('.snippet-category').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    const snippetsList = document.getElementById('snippetsList');
    snippetsList.innerHTML = '';
    
    codeSnippets[language].forEach((snippet, index) => {
        const snippetItem = document.createElement('div');
        snippetItem.className = 'snippet-item';
        snippetItem.innerHTML = `
            <h4>${snippet.name}</h4>
            <pre><code>${escapeHtml(snippet.code)}</code></pre>
            <button class="btn-insert-snippet" onclick="insertSnippet('${language}', ${index})">Insert</button>
        `;
        snippetsList.appendChild(snippetItem);
    });
}

function insertSnippet(language, index) {
    const snippet = codeSnippets[language][index];
    const codeInput = document.getElementById('codeInput');
    const cursorPos = codeInput.selectionStart;
    const textBefore = codeInput.value.substring(0, cursorPos);
    const textAfter = codeInput.value.substring(cursorPos);
    
    codeInput.value = textBefore + snippet.code + textAfter;
    codeInput.focus();
    codeInput.selectionStart = codeInput.selectionEnd = cursorPos + snippet.code.length;
    
    updateLineNumbers();
    saveCurrentFileContent();
    closeSnippetsModal();
    showNotification('Snippet inserted!');
}

function formatCode() {
    const codeInput = document.getElementById('codeInput');
    let code = codeInput.value;
    
    const project = projects.find(p => p.id === currentProjectId);
    const file = project.files.find(f => f.id === currentFileId);
    
    if (!file) return;
    
    if (file.type === 'html') {
        code = formatHTML(code);
    } else if (file.type === 'css') {
        code = formatCSS(code);
    } else if (file.type === 'javascript') {
        code = formatJS(code);
    }
    
    codeInput.value = code;
    updateLineNumbers();
    saveCurrentFileContent();
    showNotification('Code formatted!');
}

function formatHTML(html) {
    let formatted = html.replace(/>\s+</g, '><');
    let indent = 0;
    let result = '';
    
    formatted.split(/>\s*</).forEach((node, index) => {
        if (index > 0) result += '<';
        
        if (node.match(/^\/\w/)) indent--;
        
        result += '  '.repeat(Math.max(0, indent)) + node + (index < formatted.split(/>\s*</).length - 1 ? '>\n' : '');
        
        if (node.match(/^<?\w[^>]*[^\/]$/) && !node.startsWith('input') && !node.startsWith('br') && !node.startsWith('hr') && !node.startsWith('img')) {
            indent++;
        }
    });
    
    return result.trim();
}

function formatCSS(css) {
    return css
        .replace(/\s*{\s*/g, ' {\n    ')
        .replace(/;\s*/g, ';\n    ')
        .replace(/\s*}\s*/g, '\n}\n\n')
        .trim();
}

function formatJS(js) {
    return js
        .replace(/{\s*/g, ' {\n    ')
        .replace(/;\s*/g, ';\n    ')
        .replace(/}\s*/g, '\n}\n\n')
        .trim();
}

function toggleComment() {
    const codeInput = document.getElementById('codeInput');
    const start = codeInput.selectionStart;
    const end = codeInput.selectionEnd;
    const text = codeInput.value;
    
    const lineStart = text.lastIndexOf('\n', start - 1) + 1;
    const lineEnd = text.indexOf('\n', end);
    const actualLineEnd = lineEnd === -1 ? text.length : lineEnd;
    
    const line = text.substring(lineStart, actualLineEnd);
    
    const project = projects.find(p => p.id === currentProjectId);
    const file = project.files.find(f => f.id === currentFileId);
    
    let commentedLine;
    if (file.type === 'html') {
        if (line.trim().startsWith('<!--')) {
            commentedLine = line.replace(/<!--\s*/, '').replace(/\s*-->/, '');
        } else {
            commentedLine = '<!-- ' + line + ' -->';
        }
    } else if (file.type === 'css') {
        if (line.trim().startsWith('/*')) {
            commentedLine = line.replace(/\/\*\s*/, '').replace(/\s*\*\//, '');
        } else {
            commentedLine = '/* ' + line + ' */';
        }
    } else {
        if (line.trim().startsWith('//')) {
            commentedLine = line.replace(/\/\/\s*/, '');
        } else {
            commentedLine = '// ' + line;
        }
    }
    
    codeInput.value = text.substring(0, lineStart) + commentedLine + text.substring(actualLineEnd);
    updateLineNumbers();
    saveCurrentFileContent();
}

function exportProject() {
    if (!currentProjectId) {
        alert('Please select a project first');
        return;
    }
    
    const project = projects.find(p => p.id === currentProjectId);
    
    let exportContent = `Project: ${project.name}\n\n`;
    
    project.files.forEach(file => {
        exportContent += `=== ${file.name} ===\n`;
        exportContent += file.content;
        exportContent += '\n\n';
    });
    
    const blob = new Blob([exportContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.name}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    
    showNotification('Project exported!');
}

function initializeNavigation() {
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
            
            this.classList.add('active');
            
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            
            if (targetSection) {
                targetSection.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });
}

function scrollToCompiler() {
    const compilerSection = document.querySelector('#compiler');
    compilerSection.scrollIntoView({ behavior: 'smooth' });
    
    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
    document.querySelector('a[href="#compiler"]').classList.add('active');
}

function showLoginModal() {
    document.getElementById('loginModal').style.display = 'block';
}

function closeLoginModal() {
    document.getElementById('loginModal').style.display = 'none';
}

function showSignupModal() {
    document.getElementById('signupModal').style.display = 'block';
}

function closeSignupModal() {
    document.getElementById('signupModal').style.display = 'none';
}

function switchToSignup() {
    closeLoginModal();
    showSignupModal();
}

function switchToLogin() {
    closeSignupModal();
    showLoginModal();
}

window.onclick = function(event) {
    const loginModal = document.getElementById('loginModal');
    const signupModal = document.getElementById('signupModal');
    const shortcutsModal = document.getElementById('shortcutsModal');
    const snippetsModal = document.getElementById('snippetsModal');
    
    if (event.target === loginModal) {
        closeLoginModal();
    }
    if (event.target === signupModal) {
        closeSignupModal();
    }
    if (event.target === shortcutsModal) {
        closeShortcutsModal();
    }
    if (event.target === snippetsModal) {
        closeSnippetsModal();
    }
}

function handleLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(user));
        showNotification('Login successful!');
        closeLoginModal();
        updateAuthUI();
        loadUserProjects();
    } else {
        alert('Invalid email or password');
    }
}

function handleSignup(event) {
    event.preventDefault();
    
    const name = document.getElementById('signupName').value;
    const email = document.getElementById('signupEmail').value;
    const password = document.getElementById('signupPassword').value;
    
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    
    if (users.find(u => u.email === email)) {
        alert('Email already exists');
        return;
    }
    
    const newUser = {
        id: Date.now().toString(),
        name: name,
        email: email,
        password: password
    };
    
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    currentUser = newUser;
    localStorage.setItem('currentUser', JSON.stringify(newUser));
    
    showNotification('Account created successfully!');
    closeSignupModal();
    updateAuthUI();
    loadUserProjects();
}

function updateAuthUI() {
    const authButtons = document.querySelector('.auth-buttons');
    
    if (currentUser) {
        authButtons.innerHTML = `
            <span style="color: #b0b0b0; margin-right: 1rem;">Welcome, ${currentUser.name}</span>
            <button class="btn-login" onclick="logout()">Logout</button>
        `;
    }
}

function logout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    location.reload();
}

function loadUserData() {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        updateAuthUI();
        loadUserProjects();
    } else {
        createDefaultProject();
    }
}

function createDefaultProject() {
    projects = [{
        id: 'default',
        name: 'My First Project',
        files: [
            {
                id: 'file1',
                name: 'index.html',
                type: 'html',
                content: `<!DOCTYPE html>
<html>
<head>
    <title>My Project</title>
    <link rel="stylesheet" href="styles.css">
</head>
<body>
    <h1>Hello World!</h1>
    <p>Welcome to TheForge</p>
    <script src="script.js"></script>
</body>
</html>`
            },
            {
                id: 'file2',
                name: 'styles.css',
                type: 'css',
                content: `body {
    font-family: Arial, sans-serif;
    background-color: #000000ff;
    padding: 20px;
}

h1 {
    color: #5645ee;
}`
            },
            {
                id: 'file3',
                name: 'script.js',
                type: 'javascript',
                content: `console.log("Project loaded successfully!");

document.addEventListener('DOMContentLoaded', function() {
    console.log("DOM is ready!");
});`
            }
        ]
    }];
    
    saveProjects();
    loadUserProjects();
}

function loadUserProjects() {
    const userId = currentUser ? currentUser.id : 'guest';
    const savedProjects = localStorage.getItem(`projects_${userId}`);
    
    if (savedProjects) {
        projects = JSON.parse(savedProjects);
    }
    
    renderProjects();
    
    if (projects.length > 0) {
        selectProject(projects[0].id);
    }
}

function saveProjects() {
    const userId = currentUser ? currentUser.id : 'guest';
    localStorage.setItem(`projects_${userId}`, JSON.stringify(projects));
}

function renderProjects() {
    const projectsList = document.getElementById('projectsList');
    projectsList.innerHTML = '';
    
    projects.forEach(project => {
        const projectItem = document.createElement('div');
        projectItem.className = 'project-item';
        if (project.id === currentProjectId) {
            projectItem.classList.add('active');
        }
        
        projectItem.innerHTML = `
            <span class="project-delete" onclick="deleteProject('${project.id}', event)">×</span>
            <div class="project-name">${project.name}</div>
            <div class="project-files">${project.files.length} files</div>
        `;
        
        projectItem.onclick = function(e) {
            if (!e.target.classList.contains('project-delete')) {
                selectProject(project.id);
            }
        };
        
        projectsList.appendChild(projectItem);
    });
}

function createNewProject() {
    const projectName = prompt('Enter project name:');
    if (!projectName) return;
    
    const newProject = {
        id: Date.now().toString(),
        name: projectName,
        files: [
            {
                id: Date.now().toString() + '_1',
                name: 'index.html',
                type: 'html',
                content: '<!DOCTYPE html>\n<html>\n<head>\n    <title>New Project</title>\n</head>\n<body>\n    <h1>Hello World!</h1>\n</body>\n</html>'
            }
        ]
    };
    
    projects.push(newProject);
    saveProjects();
    renderProjects();
    selectProject(newProject.id);
}

function deleteProject(projectId, event) {
    event.stopPropagation();
    
    if (confirm('Are you sure you want to delete this project?')) {
        projects = projects.filter(p => p.id !== projectId);
        saveProjects();
        renderProjects();
        
        if (projects.length > 0) {
            selectProject(projects[0].id);
        } else {
            createDefaultProject();
        }
    }
}

function selectProject(projectId) {
    currentProjectId = projectId;
    const project = projects.find(p => p.id === projectId);
    
    if (project) {
        renderProjects();
        renderFileTabs(project);
        
        if (project.files.length > 0) {
            selectFile(project.files[0].id);
        }
    }
}

function renderFileTabs(project) {
    const filesTabs = document.getElementById('filesTabs');
    filesTabs.innerHTML = '';
    
    project.files.forEach(file => {
        const fileTab = document.createElement('div');
        fileTab.className = 'file-tab';
        if (file.id === currentFileId) {
            fileTab.classList.add('active');
        }
        
        fileTab.innerHTML = `
            <span class="file-tab-name">${file.name}</span>
            <span class="file-tab-close" onclick="deleteFile('${file.id}', event)">×</span>
        `;
        
        fileTab.onclick = function(e) {
            if (!e.target.classList.contains('file-tab-close')) {
                selectFile(file.id);
            }
        };
        
        filesTabs.appendChild(fileTab);
    });
}

function addNewFile() {
    if (!currentProjectId) {
        alert('Please create a project first');
        return;
    }
    
    const fileName = prompt('Enter file name (e.g., script.js, styles.css):');
    if (!fileName) return;
    
    const fileExtension = fileName.split('.').pop().toLowerCase();
    let fileType = 'text';
    
    if (fileExtension === 'html' || fileExtension === 'htm') {
        fileType = 'html';
    } else if (fileExtension === 'css') {
        fileType = 'css';
    } else if (fileExtension === 'js') {
        fileType = 'javascript';
    } else if (fileExtension === 'java') {
        fileType = 'java';
    } else if (fileExtension === 'py') {
        fileType = 'python';
    } else if (fileExtension === 'cpp' || fileExtension === 'c') {
        fileType = 'cpp';
    }
    
    const project = projects.find(p => p.id === currentProjectId);
    
    const newFile = {
        id: Date.now().toString(),
        name: fileName,
        type: fileType,
        content: ''
    };
    
    project.files.push(newFile);
    saveProjects();
    renderFileTabs(project);
    selectFile(newFile.id);
}

function deleteFile(fileId, event) {
    event.stopPropagation();
    
    const project = projects.find(p => p.id === currentProjectId);
    
    if (project.files.length === 1) {
        alert('Cannot delete the last file');
        return;
    }
    
    if (confirm('Are you sure you want to delete this file?')) {
        project.files = project.files.filter(f => f.id !== fileId);
        saveProjects();
        renderFileTabs(project);
        
        if (project.files.length > 0) {
            selectFile(project.files[0].id);
        }
    }
}

function selectFile(fileId) {
    if (currentFileId) {
        saveCurrentFileContent();
    }
    
    currentFileId = fileId;
    const project = projects.find(p => p.id === currentProjectId);
    const file = project.files.find(f => f.id === fileId);
    
    if (file) {
        document.getElementById('codeInput').value = file.content;
        updateLineNumbers();
        renderFileTabs(project);
    }
}

function saveCurrentFileContent() {
    const project = projects.find(p => p.id === currentProjectId);
    const file = project.files.find(f => f.id === currentFileId);
    
    if (file) {
        file.content = document.getElementById('codeInput').value;
        saveProjects();
    }
}

const codeInput = document.getElementById('codeInput');
const lineNumbers = document.getElementById('lineNumbers');

codeInput.addEventListener('input', function() {
    updateLineNumbers();
    saveCurrentFileContent();
});

codeInput.addEventListener('scroll', syncScroll);

function updateLineNumbers() {
    const lines = codeInput.value.split('\n').length;
    let numbers = '';
    for (let i = 1; i <= lines; i++) {
        numbers += i + '\n';
    }
    lineNumbers.textContent = numbers;
}

function syncScroll() {
    lineNumbers.scrollTop = codeInput.scrollTop;
}

function runProject() {
    if (!currentProjectId) {
        alert('Please create a project first');
        return;
    }
    
    saveCurrentFileContent();
    
    const project = projects.find(p => p.id === currentProjectId);
    const output = document.getElementById('output');
    
    const htmlFile = project.files.find(f => f.type === 'html');
    const cssFiles = project.files.filter(f => f.type === 'css');
    const jsFiles = project.files.filter(f => f.type === 'javascript');
    
    if (!htmlFile) {
        output.innerHTML = '<p class="output-error">No HTML file found in project</p>';
        return;
    }
    
    output.innerHTML = '<p class="output-success">Running project...</p>';
    
    let fullHTML = htmlFile.content;
    
    cssFiles.forEach(cssFile => {
        const cssTag = `<style>${cssFile.content}</style>`;
        if (fullHTML.includes('</head>')) {
            fullHTML = fullHTML.replace('</head>', cssTag + '</head>');
        } else {
            fullHTML = cssTag + fullHTML;
        }
    });
    
    let jsCode = '';
    jsFiles.forEach(jsFile => {
        jsCode += jsFile.content + '\n';
    });
    
    const scriptTag = `
        <script>
            const originalLog = console.log;
            const originalError = console.error;
            const logs = [];
            
            console.log = function(...args) {
                logs.push({type: 'log', message: args.join(' ')});
                originalLog.apply(console, args);
                window.parent.postMessage({type: 'console', data: logs}, '*');
            };
            
            console.error = function(...args) {
                logs.push({type: 'error', message: args.join(' ')});
                originalError.apply(console, args);
                window.parent.postMessage({type: 'console', data: logs}, '*');
            };
            
            try {
                ${jsCode}
            } catch (error) {
                console.error('Error: ' + error.message);
            }
        </script>
    `;
    
    if (fullHTML.includes('</body>')) {
        fullHTML = fullHTML.replace('</body>', scriptTag + '</body>');
    } else {
        fullHTML += scriptTag;
    }
    
    output.innerHTML = '<p class="output-success">Project Output:</p>';
    const iframe = document.createElement('iframe');
    iframe.style.width = '100%';
    iframe.style.height = '400px';
    iframe.style.border = '2px solid #5645ee';
    iframe.style.borderRadius = '6px';
    iframe.style.backgroundColor = '#ffffff';
    iframe.style.marginTop = '1rem';
    output.appendChild(iframe);
    
    const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
    iframeDoc.open();
    iframeDoc.write(fullHTML);
    iframeDoc.close();
    
    window.addEventListener('message', function(event) {
        if (event.data.type === 'console') {
            const consoleOutput = document.getElementById('consoleOutput');
            consoleOutput.innerHTML = '';
            
            event.data.data.forEach(log => {
                const logLine = document.createElement('div');
                logLine.className = 'console-line';
                
                if (log.type === 'error') {
                    logLine.innerHTML = `<span class="console-error">❌ ${escapeHtml(log.message)}</span>`;
                } else {
                    logLine.innerHTML = `<span class="console-output">✓ ${escapeHtml(log.message)}</span>`;
                }
                
                consoleOutput.appendChild(logLine);
            });
        }
    });
}

function clearOutput() {
    const output = document.getElementById('output');
    output.innerHTML = '<p class="output-placeholder">Run your project to see the output...</p>';
}

function switchPanel(panelName) {
    document.querySelectorAll('.panel-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    event.target.classList.add('active');
    
    document.querySelectorAll('.panel-content').forEach(panel => {
        panel.classList.remove('active');
    });
    
    if (panelName === 'output') {
        document.getElementById('outputArea').classList.add('active');
    } else if (panelName === 'console') {
        document.getElementById('consoleArea').classList.add('active');
    }
}

let consoleHistory = [];
let historyIndex = -1;

function handleConsoleInput(event) {
    if (event.key === 'Enter') {
        const input = document.getElementById('consoleInput');
        const command = input.value.trim();
        
        if (command) {
            executeConsoleCommand(command);
            consoleHistory.push(command);
            historyIndex = consoleHistory.length;
            input.value = '';
        }
    } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        if (historyIndex > 0) {
            historyIndex--;
            document.getElementById('consoleInput').value = consoleHistory[historyIndex];
        }
    } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        if (historyIndex < consoleHistory.length - 1) {
            historyIndex++;
            document.getElementById('consoleInput').value = consoleHistory[historyIndex];
        } else {
            historyIndex = consoleHistory.length;
            document.getElementById('consoleInput').value = '';
        }
    }
}

function executeConsoleCommand(command) {
    const consoleOutput = document.getElementById('consoleOutput');
    
    const commandLine = document.createElement('div');
    commandLine.className = 'console-line';
    commandLine.innerHTML = `<span class="console-prompt-display">></span> <span class="console-command">${escapeHtml(command)}</span>`;
    consoleOutput.appendChild(commandLine);
    
    let result = '';
    
    try {
        if (command === 'clear') {
            clearConsole();
            return;
        } else if (command === 'help') {
            result = `Available commands:
  clear - Clear console
  help - Show this help
  projects - List all projects
  files - List files in current project
  run - Run current project
  You can also execute JavaScript code directly!`;
        } else if (command === 'projects') {
            result = projects.map((p, i) => `${i + 1}. ${p.name} (${p.files.length} files)`).join('\n');
        } else if (command === 'files') {
            const project = projects.find(p => p.id === currentProjectId);
            if (project) {
                result = project.files.map((f, i) => `${i + 1}. ${f.name} (${f.type})`).join('\n');
            } else {
                result = 'No project selected';
            }
        } else if (command === 'run') {
            runProject();
            result = 'Running project...';
        } else {
            result = eval(command);
            if (result === undefined) {
                result = 'undefined';
            } else if (typeof result === 'object') {
                result = JSON.stringify(result, null, 2);
            } else {
                result = String(result);
            }
        }
    } catch (error) {
        result = `Error: ${error.message}`;
        
        const errorLine = document.createElement('div');
        errorLine.className = 'console-line';
        errorLine.innerHTML = `<span class="console-error">${escapeHtml(result)}</span>`;
        consoleOutput.appendChild(errorLine);
        consoleOutput.scrollTop = consoleOutput.scrollHeight;
        return;
    }
    
    const resultLine = document.createElement('div');
    resultLine.className = 'console-line';
    resultLine.innerHTML = `<span class="console-output">${escapeHtml(result)}</span>`;
    consoleOutput.appendChild(resultLine);
    
    consoleOutput.scrollTop = consoleOutput.scrollHeight;
}

function clearConsole() {
    document.getElementById('consoleOutput').innerHTML = '';
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}