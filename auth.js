const JournalAuth = (function() {
    // Storage keys
    const SALT_KEY = 'journal_salt';
    const DATA_KEY = 'journal_encrypted_data';
    const SESSION_KEY = 'journal_session';
    const SESSION_KEY_DATA = 'journal_session_key';
    const VERIFY_KEY = 'journal_verify';

    let encryptionKey = null;

    // Helper functions

    // Convert string to ArrayBuffer
    function stringToBuffer(str) {
        const encoder = new TextEncoder();
        return encoder.encode(str);
    }

    // Convert ArrayBuffer to string
    function bufferToString(buffer) {
        const decoder = new TextDecoder();
        return decoder.decode(buffer);
    }

    // Convert ArrayBuffer to base64 string (for localStorage)
    function bufferToBase64(buffer) {
        const bytes = new Uint8Array(buffer);
        let binary = '';
        for (let i = 0; i < bytes.length; i++) {
            binary += String.fromCharCode(bytes[i]);
        }
        return btoa(binary);
    }

    // Convert base64 string back to ArrayBuffer
    function base64ToBuffer(base64) {
        const binary = atob(base64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
            bytes[i] = binary.charCodeAt(i);
        }
        return bytes.buffer;
    }

    // Generate a random salt
    function generateSalt() {
        return crypto.getRandomValues(new Uint8Array(16));
    }

    // Generate a random IV (initialization vector) for encryption
    function generateIV() {
        return crypto.getRandomValues(new Uint8Array(12));
    }

    // Key derivation (PBKDF2)

    // Derive an encryption key from a password using PBKDF2
    async function deriveKey(password, salt) {
        // Import the password as a key
        const passwordKey = await crypto.subtle.importKey(
            'raw',
            stringToBuffer(password),
            'PBKDF2',
            false,
            ['deriveKey']
        );

        // Derive the actual encryption key
        const derivedKey = await crypto.subtle.deriveKey(
            {
                name: 'PBKDF2',
                salt: salt,
                iterations: 100000, // high number = more secure, but slower
                hash: 'SHA-256'
            },
            passwordKey,
            {
                name: 'AES-GCM',
                length: 256
            },
            true,
            ['encrypt', 'decrypt']
        );

        return derivedKey;
    }

    // Save the encryption key to sessionStorage, so it persists across page navigations
    async function saveKeyToSession(key) {
        const exported = await crypto.subtle.exportKey('raw', key);
        const keyBase64 = bufferToBase64(exported);
        sessionStorage.setItem(SESSION_KEY_DATA, keyBase64);
    }

    // Restore the encryption key from sessionStorage
    async function restoreKeyFromSession() {
        const keyBase64 = sessionStorage.getItem(SESSION_KEY_DATA);
        if (!keyBase64) return null;

        try {
            const keyBuffer = base64ToBuffer(keyBase64);
            const key = await crypto.subtle.importKey(
                'raw',
                keyBuffer,
                { name: 'AES-GCM', length: 256 },
                true,
                ['encrypt', 'decrypt']
            );
            return key;
        } catch (error) {
            console.error('Failed to restore key from session:', error);
            return null;
        }
    }

    // Encryption / Decryption (AES-GCM)

    // Encrypt data using AES-GCM
    async function encryptData(data, key) {
        const iv = generateIV();
        const dataString = JSON.stringify(data);

        const encrypted = await crypto.subtle.encrypt(
            {
                name: 'AES-GCM',
                iv: iv
            },
            key,
            stringToBuffer(dataString)
        );

        return {
            iv: bufferToBase64(iv),
            data: bufferToBase64(encrypted)
        };
    }

    // Decrypt data using AES-GCM
    async function decryptData(encryptedObj, key) {
        const iv = base64ToBuffer(encryptedObj.iv);
        const data = base64ToBuffer(encryptedObj.data);

        const decrypted = await crypto.subtle.decrypt(
            {
                name: 'AES-GCM',
                iv: iv
            },
            key,
            data
        );

        const jsonString = bufferToString(decrypted);
        return JSON.parse(jsonString);
    }

    // Main API functions

    // Check if a journal already exists (user has set up a password before)
    function hasExistingJournal() {
        return localStorage.getItem(SALT_KEY) !== null;
    }

    // Check if user is currently logged in
    function isLoggedIn() {
        return sessionStorage.getItem(SESSION_KEY) === 'true' && encryptionKey !== null;
    }

    // Initialize a new journal with the given password, called when user sets up their journal for the first time
    async function initializeJournal(password) {
        const salt = generateSalt();

        encryptionKey = await deriveKey(password, salt);

        // Create a verification token (encrypt a known string to verify password later)
        const verifyToken = await encryptData({ verify: 'journal_auth' }, encryptionKey);

        // Initialize empty journal data
        const bingoGoals = {};
        const bingoMarked = {};
        for (let i = 1; i <= 25; i++) {
            bingoGoals[i] = '';
            bingoMarked[i] = false;
        }

        const initialData = {
            journal_daily_entries: [],
            journal_weekly_tasks: [],
            journal_pile_of_stuff: {
                'ideation': [],
                'learning': [],
                'life-lesson': [],
                'inspiration': []
            },
            journal_bingo_year: { goals: bingoGoals, marked: bingoMarked }
        };

        // Encrypt and save the initial data
        const encryptedData = await encryptData(initialData, encryptionKey);

        localStorage.setItem(SALT_KEY, bufferToBase64(salt));
        localStorage.setItem(VERIFY_KEY, JSON.stringify(verifyToken));
        localStorage.setItem(DATA_KEY, JSON.stringify(encryptedData));

        // Mark session as logged in and save key to session
        sessionStorage.setItem(SESSION_KEY, 'true');
        await saveKeyToSession(encryptionKey);

        console.log('Journal initialized successfully!');
    }

    // Attempt to login with the given password
    async function login(password) {
        try {
            const saltBase64 = localStorage.getItem(SALT_KEY);
            if (!saltBase64) {
                return false;
            }

            const salt = new Uint8Array(base64ToBuffer(saltBase64));

            const key = await deriveKey(password, salt);

            // Try to decrypt the verification token
            const verifyTokenStr = localStorage.getItem(VERIFY_KEY);
            if (!verifyTokenStr) {
                return false;
            }

            const verifyToken = JSON.parse(verifyTokenStr);

            const decrypted = await decryptData(verifyToken, key);

            if (decrypted.verify === 'journal_auth') {
                // Password is correct
                encryptionKey = key;
                sessionStorage.setItem(SESSION_KEY, 'true');
                await saveKeyToSession(key);
                console.log('Login successful!');
                return true;
            }

            return false;
        } catch (error) {
            // Decryption failed, wrong password
            console.log('Login failed - wrong password');
            return false;
        }
    }

    // Logout - clear the session
    function logout() {
        encryptionKey = null;
        sessionStorage.removeItem(SESSION_KEY);
        sessionStorage.removeItem(SESSION_KEY_DATA);
        window.location.href = 'login.html';
    }

    // Get all journal data (decrypted)
    // Must be logged in first!
    async function getAllData() {
        if (!encryptionKey) {
            console.error('Not logged in!');
            return null;
        }

        const encryptedStr = localStorage.getItem(DATA_KEY);
        if (!encryptedStr) {
            return {
                journal_daily_entries: [],
                journal_weekly_tasks: [],
                journal_pile_of_stuff: {},
                journal_bingo_year: { goals: {}, marked: {} }
            };
        }

        const encrypted = JSON.parse(encryptedStr);
        return await decryptData(encrypted, encryptionKey);
    }

    // Save all journal data (encrypts before saving)
    async function saveAllData(data) {
        if (!encryptionKey) {
            console.error('Not logged in!');
            return false;
        }

        const encrypted = await encryptData(data, encryptionKey);
        localStorage.setItem(DATA_KEY, JSON.stringify(encrypted));
        return true;
    }

    // Get a specific storage key's data
    async function getData(key) {
        const allData = await getAllData();
        if (!allData) return null;
        return allData[key];
    }

    // Save data for a specific storage key
    async function saveData(key, value) {
        const allData = await getAllData();
        if (!allData) return false;
        allData[key] = value;
        return await saveAllData(allData);
    }

    // Restore session from sessionStorage
    // Called on page load to check if user was previously logged in
    async function restoreSession() {
        if (sessionStorage.getItem(SESSION_KEY) !== 'true') {
            return false;
        }

        const restoredKey = await restoreKeyFromSession();
        if (restoredKey) {
            encryptionKey = restoredKey;
            console.log('Session restored successfully');
            return true;
        }

        return false;
    }

    // Check auth and redirect to login if not logged in at the start of every page
    async function requireAuth() {
        if (!hasExistingJournal()) {
            window.location.href = 'login.html';
            return false;
        }

        if (!isLoggedIn()) {
            window.location.href = 'login.html';
            return false;
        }

        return true;
    }

    return {
        hasExistingJournal,
        isLoggedIn,
        initializeJournal,
        login,
        logout,
        getAllData,
        saveAllData,
        getData,
        saveData,
        restoreSession,
        requireAuth
    };
})();

// Auto check auth on page load

document.addEventListener('DOMContentLoaded', async () => {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';

    // Don't check auth on the login page
    if (currentPage === 'login.html') {
        return;
    }

    // Check if journal exists
    if (!JournalAuth.hasExistingJournal()) {
        window.location.href = 'login.html';
        return;
    }

    // Try to restore the session from sessionStorage
    const restored = await JournalAuth.restoreSession();
    if (!restored) {
        window.location.href = 'login.html';
    }
});
