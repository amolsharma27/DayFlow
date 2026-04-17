const Auth = {
    // Mock user database in localStorage
    getUsers() {
        return JSON.parse(localStorage.getItem('dayflow_users') || '[]');
    },
    
    saveUsers(users) {
        localStorage.setItem('dayflow_users', JSON.stringify(users));
    },

    register(name, email, password) {
        const users = this.getUsers();
        if (users.find(u => u.email === email)) {
            return { success: false, message: 'Email already used.' };
        }
        const newUser = {
            id: Date.now(),
            name,
            email,
            password, // In a real app, this would be hashed
            tasks: [],
            habits: [],
            diary: []
        };
        users.push(newUser);
        this.saveUsers(users);
        this.login(email, password);
        return { success: true };
    },

    login(email, password) {
        const users = this.getUsers();
        const user = users.find(u => u.email === email && u.password === password);
        if (user) {
            localStorage.setItem('dayflow_current_user', JSON.stringify({
                id: user.id,
                name: user.name,
                email: user.email
            }));
            return { success: true };
        }
        return { success: false, message: 'Login failed. Check your email and password.' };
    },

    logout() {
        localStorage.removeItem('dayflow_current_user');
        window.location.href = 'index.html';
    },

    getCurrentUser() {
        return JSON.parse(localStorage.getItem('dayflow_current_user'));
    },

    requireAuth() {
        if (!this.getCurrentUser()) {
            window.location.href = 'login.html';
        }
    },

    getUserData() {
        const currentUser = this.getCurrentUser();
        if (!currentUser) return null;
        const users = this.getUsers();
        return users.find(u => u.id === currentUser.id);
    },

    updateUserData(data) {
        const currentUser = this.getCurrentUser();
        if (!currentUser) return;
        let users = this.getUsers();
        const index = users.findIndex(u => u.id === currentUser.id);
        if (index !== -1) {
            users[index] = { ...users[index], ...data };
            this.saveUsers(users);
        }
    }
};

// Global Thoughts (Shared for "Community" feel, using localStorage for all users to see on same machine)
const Board = {
    getThoughts() {
        return JSON.parse(localStorage.getItem('dayflow_thoughts') || '[]');
    },
    saveThought(mood, text) {
        const thoughts = this.getThoughts();
        thoughts.unshift({
            id: Date.now(),
            mood,
            text,
            likes: 0,
            time: 'Just now',
            timestamp: new Date().toISOString()
        });
        localStorage.setItem('dayflow_thoughts', JSON.stringify(thoughts.slice(0, 50)));
        return thoughts;
    },
    toggleLike(id) {
        let thoughts = this.getThoughts();
        const t = thoughts.find(item => item.id === id);
        if (t) {
            t.likes = (t.likes || 0) + 1; // Simple like increment
            localStorage.setItem('dayflow_thoughts', JSON.stringify(thoughts));
        }
        return thoughts;
    }
};
