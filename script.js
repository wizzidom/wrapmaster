// Supabase configuration
const SUPABASE_URL = 'https://ambfzfwunqeumfbgaacp.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFtYmZ6Znd1bnFldW1mYmdhYWNwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI0NTA0MjEsImV4cCI6MjA3ODAyNjQyMX0.6_1OCz9VhJxAEAvQFsg3JhQiMwBYA7XepCXHPXLHXTQ';

// Debug logging

// Initialize Supabase client safely
if (!window.supabaseClient) {
    window.supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}
// Use var instead of const to avoid redeclaration errors
var supabase = window.supabaseClient;

// Test connection
supabase.auth.getSession().then(({ data, error }) => {
    if (error) {
        console.error('Supabase connection error:', error);
    } else {
    }
});

// Helpers: HTML-escape user text, format money as R6 000.00
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmtR = n => 'R' + (Number(n) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

// Business details and document wording (edit here)
const BUSINESS = {
    name: 'Kitchen Wrap Masters', area: 'Joburg South', phone: '071 958 5783', email: 'wiseman@kitchenwrapmasters.co.za',
    terms: 'https://kitchenwrapmasters.co.za/pages/termsandconditions.html',
    bank: [], // loaded from business_settings after login (never stored in this file)
    scopes: {
        kitchen: [
        'Wrapping of cupboard door fronts', 'Wrapping over the edges of each door', 'Wrapping of all visible edging',
        'Cleaning and preparation of all surfaces before wrapping', 'Cleaning of handles',
        'Adjustment of damaged hinges where necessary', 'Adjustment of damaged drawer runners where necessary',
        'Silicone application to relevant areas', 'Sanding of the doors where necessary',
        'Reinstallation and adjustment of doors, drawers and hardware after wrapping',
        'Final cleaning and finishing to ensure a neat, professional result'],
        wardrobe: ['Wrapping of wardrobe door fronts', 'Wrapping over the edges of each door', 'Wrapping of all visible edging', 'Cleaning and preparation of all surfaces before wrapping', 'Cleaning of handles', 'Adjustment of damaged hinges where necessary', 'Sanding of the doors where necessary', 'Reinstallation and adjustment of doors and hardware after wrapping', 'Final cleaning and finishing to ensure a neat, professional result'],
        appliance: ['Cleaning and preparation of the appliance surfaces before wrapping', 'Wrapping of the visible exterior panels', 'Wrapping over the edges where necessary', 'Final cleaning and finishing to ensure a neat, professional result'],
        tinting: ['Cleaning and preparation of the glass before application', 'Application of window tint film', 'Trimming of the film to fit each pane', 'Final cleaning and finishing to ensure a neat, professional result'],
        frosting: ['Cleaning and preparation of the glass before application', 'Application of frosting film', 'Trimming of the film to fit each pane', 'Final cleaning and finishing to ensure a neat, professional result'],
        wallpaper: ['Cleaning and preparation of the wall surface', 'Hanging of wallpaper', 'Matching of patterns where applicable', 'Trimming and finishing at edges, corners and fittings', 'Removal of offcuts and final cleaning']
    },
    // "Please note" text is only printed for the services listed here
    notes: {
        kitchen: 'We wrap the front of the doors and over the edges only. The inside of the doors and internal cabinet sections are not included. We do not wrap countertops.',
        wardrobe: 'We wrap the front of the doors and over the edges only. The inside of the wardrobe is not included.'
    }
};
const ORANGE = [255, 106, 0], DARK = [26, 31, 31], GREY = [105, 110, 110], SOFT = [246, 246, 244];

// Pricing config: edit rates here (single source of truth)
const PRICING = {
    doorsPerSqm: 2, sidesPerDay: 30, installPerSide: 95, foodPerDay: 300,
    materials: [
        { id: 'coverstyle', name: 'Coverstyle', rate: 500 },
        { id: 'policut', name: 'Policut 6000', rate: 120 },
        { id: 'hexis', name: 'Hexis', rate: 120 },
        { id: 'maizey', name: 'Maizey Plastics', rate: 120 },
        { id: 'stixo', name: 'Stixo (Gloss White/Light Grey)', rate: 80 }
    ]
};

PRICING.depositPct = 50;
BUSINESS.validityDays = 30;
BUSINESS.followUpDays = 3;
PRICING.vatPct = 15;
BUSINESS.vatNumber = '';
PRICING.appliances = [
    { id: 'side_by_side', name: '2 door side by side fridge', price: 3800 },
    { id: 'top_bottom', name: 'Double door top/bottom fridge', price: 2800 },
    { id: 'chest', name: 'Chest freezer', price: 1800 },
    { id: 'bar', name: 'Bar fridge', price: 1300 },
    { id: 'washer', name: 'Washing machine', price: 1800 },
    { id: 'dishwasher', name: 'Dishwasher', price: 1800 },
    { id: 'dryer', name: 'Tumble dryer', price: 1800 }
];
const SERVICES = {
    kitchen: { name: 'Kitchen cabinet wrapping' }, wardrobe: { name: 'Wardrobe wrapping' }, appliance: { name: 'Appliance wrapping' },
    tinting: { name: 'Window tinting', rate: 750 }, frosting: { name: 'Window frosting', rate: 650 }, wallpaper: { name: 'Wallpaper', rate: 750 }, countertop: { name: 'Countertop wrapping' }
};

PRICING.countertopFinishes = [{ id: 'marble', name: 'Marble', price: 457.87 }, { id: 'plain', name: 'Plain colour', price: 150 }];
PRICING.countertopInstall = 350;
PRICING.finishes = { tinting: [], frosting: [], wallpaper: [] };
BUSINESS.scopes.countertop = ['Cleaning and preparation of the countertop surface before wrapping', 'Wrapping of the countertop surface and visible edges', 'Trimming around sinks, hobs and fittings where necessary', 'Final cleaning and finishing to ensure a neat, professional result'];
const slugId = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'item';

const STAGE_LABELS = { accepted: 'Accepted', deposit_requested: 'Deposit requested', deposit_received: 'Deposit received', scheduled: 'Scheduled', in_progress: 'In progress', snagging: 'Snagging', awaiting_payment: 'Awaiting payment', complete: 'Complete' };
const SERVICE_SHORT = { kitchen: 'Kitchen', wardrobe: 'Wardrobe', appliance: 'Appliance', tinting: 'Tinting', frosting: 'Frosting', wallpaper: 'Wallpaper', countertop: 'Countertop' };

// User authentication and quote calculator functionality
class VinylQuoteApp {
    constructor() {
        this.currentUser = null;
        this.currentQuote = null;
        this.savedQuotes = [];
        this.filteredQuotes = [];
        this.filteredHistory = [];
        this.customers = [];
        this.filteredCustomers = [];
        this.customLineItems = [];
        this.uploadedPhotos = [];
        this.calculatorMode = 'doors'; // 'doors' or 'sqm'
        this.editingCustomerId = null;
        this.currentMonth = new Date();
        this.init();
    }

    init() {
        this.serviceLines = [];
        this.depositTouched = false;
        this.renderMaterials();
        this.bindServiceEvents();
        this.bindEvents();
        this.checkAuthStatus();
    }

    bindEvents() {
        // Auth tab switching
        document.getElementById('login-tab').addEventListener('click', () => this.showLoginForm());
        document.getElementById('signup-tab').addEventListener('click', () => this.showSignupForm());

        // Form submissions
        document.getElementById('loginForm').addEventListener('submit', (e) => this.handleLogin(e));
        document.getElementById('signupForm').addEventListener('submit', (e) => this.handleSignup(e));

        // Logout buttons
        document.getElementById('logout-btn').addEventListener('click', () => this.logout());
        document.getElementById('logout-btn-saved').addEventListener('click', () => this.logout());
        document.getElementById('logout-btn-customers').addEventListener('click', () => this.logout());
        document.getElementById('logout-btn-calendar').addEventListener('click', () => this.logout());
        document.getElementById('logout-btn-history').addEventListener('click', () => this.logout());

        // Navigation - Global nav buttons (accessible from all pages)
        // From Calculator
        document.getElementById('nav-customers-btn').addEventListener('click', () => this.showCustomersSection());
        document.getElementById('nav-quotes-btn').addEventListener('click', () => this.showSavedQuotes());
        document.getElementById('nav-calendar-btn').addEventListener('click', () => this.showCalendarSection());
        document.getElementById('nav-history-btn').addEventListener('click', () => this.showHistorySection());
        
        // From Customers
        document.getElementById('nav-calculator-btn-2').addEventListener('click', () => this.showQuoteSection());
        document.getElementById('nav-quotes-btn-2').addEventListener('click', () => this.showSavedQuotes());
        document.getElementById('nav-calendar-btn-2').addEventListener('click', () => this.showCalendarSection());
        document.getElementById('nav-history-btn-2').addEventListener('click', () => this.showHistorySection());
        
        // From Calendar
        document.getElementById('nav-calculator-btn-3').addEventListener('click', () => this.showQuoteSection());
        document.getElementById('nav-customers-btn-3').addEventListener('click', () => this.showCustomersSection());
        document.getElementById('nav-quotes-btn-3').addEventListener('click', () => this.showSavedQuotes());
        document.getElementById('nav-history-btn-3').addEventListener('click', () => this.showHistorySection());
        
        // From History
        document.getElementById('nav-calculator-btn-4').addEventListener('click', () => this.showQuoteSection());
        document.getElementById('nav-customers-btn-4').addEventListener('click', () => this.showCustomersSection());
        document.getElementById('nav-quotes-btn-4').addEventListener('click', () => this.showSavedQuotes());
        document.getElementById('nav-calendar-btn-4').addEventListener('click', () => this.showCalendarSection());
        
        // From Saved Quotes
        document.getElementById('nav-calculator-btn-5').addEventListener('click', () => this.showQuoteSection());
        document.getElementById('nav-customers-btn-5').addEventListener('click', () => this.showCustomersSection());
        document.getElementById('nav-calendar-btn-5').addEventListener('click', () => this.showCalendarSection());
        document.getElementById('nav-history-btn-5').addEventListener('click', () => this.showHistorySection());
        
        // Other navigation
        document.getElementById('view-calendar-btn').addEventListener('click', () => this.showCalendarSection());
        document.getElementById('create-first-quote-btn').addEventListener('click', () => this.showQuoteSection());

        // Search and filtering
        document.getElementById('quote-search').addEventListener('input', () => this.filterQuotes());
        document.getElementById('material-filter').addEventListener('change', () => this.filterQuotes());
        document.getElementById('status-filter').addEventListener('change', () => this.filterQuotes());
        document.getElementById('date-filter').addEventListener('change', () => this.filterQuotes());
        document.getElementById('clear-filters-btn').addEventListener('click', () => this.clearFilters());
        document.getElementById('customer-search').addEventListener('input', () => this.filterCustomers());

        // Export functionality
        document.getElementById('export-all-btn').addEventListener('click', () => this.exportToPDF('all'));
        document.getElementById('export-filtered-btn').addEventListener('click', () => this.exportToPDF('filtered'));
        document.getElementById('export-csv-btn').addEventListener('click', () => this.exportCSV());

        // Calculator mode toggle
        document.getElementById('doors-mode-btn').addEventListener('click', () => this.switchToDoorsMode());
        document.getElementById('sqm-mode-btn').addEventListener('click', () => this.switchToSqmMode());

        // Customer management
        document.getElementById('customer-select').addEventListener('change', () => this.handleCustomerSelection());
        document.getElementById('manage-customers-btn').addEventListener('click', () => this.showCustomersSection());
        document.getElementById('add-customer-btn').addEventListener('click', () => this.showCustomerModal());
        document.getElementById('customer-form').addEventListener('submit', (e) => this.saveCustomer(e));
        document.getElementById('close-customer-modal').addEventListener('click', () => this.hideCustomerModal());
        document.getElementById('cancel-customer-modal').addEventListener('click', () => this.hideCustomerModal());

        // Custom line items
        document.getElementById('add-custom-item-btn').addEventListener('click', () => this.addCustomLineItem());

        // Photo upload
        document.getElementById('upload-photo-btn').addEventListener('click', () => document.getElementById('photo-input').click());
        document.getElementById('photo-input').addEventListener('change', (e) => this.handlePhotoUpload(e));

        // Calendar
        document.getElementById('calendar-month-select').addEventListener('change', () => this.renderCalendar());
        document.getElementById('calendar-status-filter').addEventListener('change', () => this.renderCalendar());

        // History
        document.getElementById('history-search').addEventListener('input', () => this.filterHistory());
        document.getElementById('history-date-filter').addEventListener('change', () => this.filterHistory());
        document.getElementById('clear-history-filters-btn').addEventListener('click', () => this.clearHistoryFilters());

        // Quote calculator
        document.getElementById('doors-input').addEventListener('input', () => this.handleDoorsInput());
        document.getElementById('sqm-input').addEventListener('input', () => this.handleSqmInput());
        document.querySelectorAll('input[name="material"]').forEach(radio => {
            radio.addEventListener('change', () => this.handleMaterialSelection());
        });
        document.getElementById('transport-input').addEventListener('input', () => this.handleTransportInput());
        document.getElementById('calculate-btn').addEventListener('click', () => this.calculateQuote());
        document.getElementById('new-quote-btn').addEventListener('click', () => this.resetQuote());
        document.getElementById('save-quote-btn').addEventListener('click', () => this.saveQuote());
    }

    showLoginForm() {
        document.getElementById('login-tab').classList.add('active');
        document.getElementById('signup-tab').classList.remove('active');
        document.getElementById('login-form').classList.remove('hidden');
        document.getElementById('signup-form').classList.add('hidden');
    }

    showSignupForm() {
        document.getElementById('signup-tab').classList.add('active');
        document.getElementById('login-tab').classList.remove('active');
        document.getElementById('signup-form').classList.remove('hidden');
        document.getElementById('login-form').classList.add('hidden');
    }

    async handleLogin(e) {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;

        if (!email || !password) {
            this.showError('Please fill in all fields');
            return;
        }

        try {
            const { data, error } = await supabase.auth.signInWithPassword({
                email: email,
                password: password
            });

            if (error) {
                this.showError(error.message);
                return;
            }

            this.currentUser = data.user;
            this.showQuoteSection();
            this.showSuccess('Login successful!');
        } catch (error) {
            this.showError('Login failed. Please try again.');
        }
    }

    async handleSignup(e) {
        e.preventDefault();
        const name = document.getElementById('signup-name').value;
        const email = document.getElementById('signup-email').value;
        const password = document.getElementById('signup-password').value;

        if (!name || !email || !password) {
            this.showError('Please fill in all fields');
            return;
        }

        if (password.length < 6) {
            this.showError('Password must be at least 6 characters long');
            return;
        }

        try {

            const { data, error } = await supabase.auth.signUp({
                email: email,
                password: password,
                options: {
                    data: {
                        full_name: name
                    }
                }
            });
         

            if (error) {
                console.error('Supabase signup error:', error);
                this.showError(error.message);
                return;
            }

            this.currentUser = data.user;
            this.showQuoteSection();
            this.showSuccess('Account created successfully!');
        } catch (error) {
            console.error('Signup catch error:', error);
            this.showError('Signup failed: ' + error.message);
        }
    }

    async logout() {
        try {
            await supabase.auth.signOut();
            this.currentUser = null;
            this.showAuthSection();
            this.resetQuote();
        } catch (error) {
            this.showError('Logout failed. Please try again.');
        }
    }

    async checkAuthStatus() {
        try {
            const { data: { user } } = await supabase.auth.getUser();

            if (user) {
                this.currentUser = user;
                this.showQuoteSection();
            } else {
                this.showAuthSection();
            }
        } catch (error) {
            this.showAuthSection();
        }

        // Listen for auth changes
        supabase.auth.onAuthStateChange((event, session) => {
            if (event === 'SIGNED_IN') {
                const isNew = !this.currentUser || this.currentUser.id !== session.user.id;
                this.currentUser = session.user;
                if (isNew) this.showQuoteSection();
            } else if (event === 'SIGNED_OUT') {
                this.currentUser = null;
                this.showAuthSection();
            }
        });
    }

    showAuthSection() {
        document.getElementById('auth-section').classList.remove('hidden');
        document.getElementById('quote-section').classList.add('hidden');
        document.getElementById('customers-section').classList.add('hidden');
        document.getElementById('calendar-section').classList.add('hidden');
        document.getElementById('history-section').classList.add('hidden');
        document.getElementById('saved-quotes-section').classList.add('hidden');
    }

    async showQuoteSection() {
        document.getElementById('auth-section').classList.add('hidden');
        document.getElementById('quote-section').classList.remove('hidden');
        document.getElementById('customers-section').classList.add('hidden');
        document.getElementById('calendar-section').classList.add('hidden');
        document.getElementById('history-section').classList.add('hidden');
        document.getElementById('saved-quotes-section').classList.add('hidden');
        await this.loadCustomers();
        this.populateCustomerDropdown();
        if (!this.settingsLoaded) { this.settingsLoaded = true; this.loadBusinessSettings(); }
        if (!this.draftAsked) { this.draftAsked = true; this.restoreDraft(); }
    }

    async showCustomersSection() {
        document.getElementById('auth-section').classList.add('hidden');
        document.getElementById('quote-section').classList.add('hidden');
        document.getElementById('customers-section').classList.remove('hidden');
        document.getElementById('calendar-section').classList.add('hidden');
        document.getElementById('history-section').classList.add('hidden');
        document.getElementById('saved-quotes-section').classList.add('hidden');
        await this.loadCustomers();
    }

    async showCalendarSection() {
        document.getElementById('auth-section').classList.add('hidden');
        document.getElementById('quote-section').classList.add('hidden');
        document.getElementById('customers-section').classList.add('hidden');
        document.getElementById('calendar-section').classList.remove('hidden');
        document.getElementById('history-section').classList.add('hidden');
        document.getElementById('saved-quotes-section').classList.add('hidden');
        await this.loadSavedQuotes();
        this.initializeCalendar();
        this.renderCalendar();
    }

    async showHistorySection() {
        document.getElementById('auth-section').classList.add('hidden');
        document.getElementById('quote-section').classList.add('hidden');
        document.getElementById('customers-section').classList.add('hidden');
        document.getElementById('calendar-section').classList.add('hidden');
        document.getElementById('history-section').classList.remove('hidden');
        document.getElementById('saved-quotes-section').classList.add('hidden');
        await this.loadSavedQuotes();
        this.renderHistory();
    }

    async showSavedQuotes() {
        document.getElementById('auth-section').classList.add('hidden');
        document.getElementById('quote-section').classList.add('hidden');
        document.getElementById('customers-section').classList.add('hidden');
        document.getElementById('calendar-section').classList.add('hidden');
        document.getElementById('history-section').classList.add('hidden');
        document.getElementById('saved-quotes-section').classList.remove('hidden');
        await this.loadCustomers();
        await this.loadSavedQuotes();
    }

    switchToDoorsMode() {
        this.calculatorMode = 'doors';
        document.getElementById('doors-mode-btn').classList.add('active');
        document.getElementById('sqm-mode-btn').classList.remove('active');
        document.getElementById('doors-input-step').classList.remove('hidden');
        document.getElementById('sqm-input-step').classList.add('hidden');
        const s = parseFloat(document.getElementById('sqm-input').value);
        if (s > 0 && !document.getElementById('doors-input').value) document.getElementById('doors-input').value = Math.ceil(s * PRICING.doorsPerSqm);
        this.handleDoorsInput();
    }

    switchToSqmMode() {
        this.calculatorMode = 'sqm';
        document.getElementById('sqm-mode-btn').classList.add('active');
        document.getElementById('doors-mode-btn').classList.remove('active');
        document.getElementById('sqm-input-step').classList.remove('hidden');
        document.getElementById('doors-input-step').classList.add('hidden');
        const d = parseInt(document.getElementById('doors-input').value);
        if (d > 0 && !document.getElementById('sqm-input').value) document.getElementById('sqm-input').value = d / PRICING.doorsPerSqm;
        this.handleSqmInput();
    }

    handleDoorsInput() {
        this.recalcIfShown();
        const doorsInput = document.getElementById('doors-input');
        const materialStep = document.getElementById('material-step');

        if (doorsInput.value && parseInt(doorsInput.value) > 0) {
            materialStep.style.display = 'block';
        } else {
            materialStep.style.display = 'none';
            document.getElementById('transport-step').style.display = 'none';
            this.hideCalculateButton();
        }
    }

    handleSqmInput() {
        this.recalcIfShown();
        const sqmInput = document.getElementById('sqm-input');
        const materialStep = document.getElementById('material-step');

        if (sqmInput.value && parseFloat(sqmInput.value) > 0) {
            materialStep.style.display = 'block';
        } else {
            materialStep.style.display = 'none';
            document.getElementById('transport-step').style.display = 'none';
            this.hideCalculateButton();
        }
    }

    handleMaterialSelection() {
        this.recalcIfShown();
        const selectedMaterial = document.querySelector('input[name="material"]:checked');
        const transportStep = document.getElementById('transport-step');
        const customItemsStep = document.getElementById('custom-items-step');
        const photoUploadStep = document.getElementById('photo-upload-step');
        const calculateBtn = document.getElementById('calculate-btn');

        const anything = selectedMaterial || this.serviceLines.length || this.customLineItems.length;
        customItemsStep.style.display = 'block';
        transportStep.style.display = photoUploadStep.style.display = calculateBtn.style.display = anything ? 'block' : 'none';
    }

    handleTransportInput() {
        this.recalcIfShown();
        // Show custom items and photo upload steps when transport is visible
        const transportStep = document.getElementById('transport-step');
        const customItemsStep = document.getElementById('custom-items-step');
        const photoUploadStep = document.getElementById('photo-upload-step');
        if (transportStep.style.display !== 'none') {
            customItemsStep.style.display = 'block';
            photoUploadStep.style.display = 'block';
        }
    }

    handleCustomerSelection() {
        const customerId = document.getElementById('customer-select').value;
        const customerInfo = document.getElementById('customer-info');
        
        if (customerId) {
            const customer = this.customers.find(c => c.id === customerId);
            if (customer) {
                customerInfo.innerHTML = `
                    <div class="customer-details">
                        <p><strong>${esc(customer.name)}</strong></p>
                        ${customer.phone ? `<p>📞 ${esc(customer.phone)}</p>` : ''}
                        ${customer.email ? `<p>📧 ${esc(customer.email)}</p>` : ''}
                        ${customer.address ? `<p>📍 ${esc(customer.address)}</p>` : ''}
                    </div>
                `;
                customerInfo.classList.remove('hidden');
            }
        } else {
            customerInfo.classList.add('hidden');
        }
    }

    async addCustomLineItem() {
        const r = await this.ask({ title: 'Add additional charge', fields: [
            { name: 'description', label: 'Description', required: true },
            { name: 'amount', label: 'Amount (R) - use a minus for a discount', type: 'number', step: '0.01', required: true }], okText: 'Add' });
        if (!r) return;
        const description = r.description;
        const amount = parseFloat(r.amount);
        if (isNaN(amount) || amount === 0) {
            this.showError('Please enter a valid amount');
            return;
        }

        this.customLineItems.push({
            description: description.trim(),
            amount: amount
        });

        this.renderCustomLineItems();
        this.updateCustomItemsTotal();
    }

    renderCustomLineItems() {
        const container = document.getElementById('custom-items-list');
        
        if (this.customLineItems.length === 0) {
            container.innerHTML = '<p class="no-items-text">No additional charges added</p>';
            return;
        }

        container.innerHTML = this.customLineItems.map((item, index) => `
            <div class="custom-line-item">
                <span class="item-description">${esc(item.description)}</span>
                <span class="item-amount">${fmtR(item.amount)}</span>
                <button class="remove-item-btn" onclick="app.removeCustomLineItem(${index})">×</button>
            </div>
        `).join('');
    }

    removeCustomLineItem(index) {
        this.customLineItems.splice(index, 1);
        this.renderCustomLineItems();
        this.updateCustomItemsTotal();
    }

    updateCustomItemsTotal() {
        this.handleMaterialSelection();
        this.saveDraft();
    }

    hideCalculateButton() {
        if (this.serviceLines.length || this.customLineItems.length) { this.recalcIfShown(); return; }
        document.getElementById('calculate-btn').style.display = 'none';
        document.getElementById('quote-result').style.display = 'none';
        document.getElementById('transport-step').style.display = 'none';
    }

    calculateQuote(silent = false) {
        const bad = m => { if (silent) { this.currentQuote = null; document.getElementById('quote-result').style.display = 'none'; } else { this.showError(m); } };
        const sel = document.querySelector('input[name="material"]:checked'), lines = this.serviceLines;
        let doors = 0, squareMetres = 0;
        if (this.calculatorMode === 'doors') {
            doors = parseInt(document.getElementById('doors-input').value) || 0;
            squareMetres = doors / PRICING.doorsPerSqm;
        } else {
            squareMetres = parseFloat(document.getElementById('sqm-input').value) || 0;
            doors = Math.ceil(squareMetres * PRICING.doorsPerSqm);
        }
        const hasCab = doors > 0;
        if (!hasCab && !lines.length && !this.customLineItems.length) { bad(this.calculatorMode === 'doors' ? 'Please enter a valid number of doors' : 'Please enter a valid square metres value'); return; }
        if (hasCab && !sel) { bad('Please select a material type'); return; }
        if (hasCab && sel.value === '__custom' && !this.customMaterial) { bad('Enter the custom finish details'); return; }
        const ward = lines.filter(l => l.service_type === 'wardrobe'), wardSides = ward.reduce((s, l) => s + l.qty, 0), wardSqm = ward.reduce((s, l) => s + l.details.sqm, 0);
        const cabDays = Math.ceil((doors + wardSides) / PRICING.sidesPerDay);
        const autoDays = Math.max(1, cabDays + (lines.some(l => l.service_type !== 'wardrobe') ? 1 : 0)), daysRaw = parseInt(document.getElementById('days-input').value), projectDays = daysRaw > 0 ? daysRaw : autoDays;
        const materialRate = hasCab ? parseFloat(sel.dataset.rate) : 0;
        const materialName = hasCab ? this.getMaterialName(sel.value) : (lines.length ? 'Other services' : 'Custom items');
        const materialCost = squareMetres * materialRate, installationFee = doors * PRICING.installPerSide;
        const foodRaw = document.getElementById('food-input').value;
        const foodCost = foodRaw !== '' ? Math.max(0, parseFloat(foodRaw) || 0) : cabDays * PRICING.foodPerDay;
        const transportCost = Math.max(0, parseFloat(document.getElementById('transport-input').value) || 0);
        const customItemsTotal = this.customLineItems.reduce((s, x) => s + x.amount, 0);
        const linesTotal = lines.reduce((s, l) => s + l.line_total, 0);
        const subtotal = materialCost + installationFee + foodCost + transportCost + customItemsTotal + linesTotal;
        const vat = document.getElementById('vat-toggle').checked ? Math.round(subtotal * PRICING.vatPct) / 100 : 0;
        const totalCost = subtotal + vat;
        this.displayQuoteResult({ doors, squareMetres, projectDays, materialName, materialRate, materialCost, installationFee, foodCost, transportCost, customItemsTotal, linesTotal, hasCab, custom: hasCab && sel.value === '__custom', totalCost, vat, subtotal, totalSides: doors + wardSides, totalSqm: squareMetres + wardSqm });
    }

    bindServiceEvents() {
        document.querySelectorAll('[data-svc]').forEach(b => { b.onclick = () => this.addServiceLine(b.dataset.svc); });
        document.getElementById('food-input').addEventListener('input', () => this.recalcIfShown());
        document.getElementById('deposit-required').addEventListener('change', () => { this.depositTouched = true; });
        document.getElementById('days-input').addEventListener('input', () => this.recalcIfShown());
        document.getElementById('vat-toggle').addEventListener('change', () => this.recalcIfShown());
        document.getElementById('view-list-btn').onclick = () => this.setView('list');
        document.getElementById('view-board-btn').onclick = () => this.setView('board');
        const qs = document.getElementById('quote-section');
        let timer;
        ['input', 'change'].forEach(ev => qs.addEventListener(ev, () => { clearTimeout(timer); timer = setTimeout(() => this.saveDraft(), 400); }));
    }

    async addServiceLine(type) {
        const S = SERVICES[type], round2 = x => Math.round(x * 100) / 100;
        const saveField = { name: 'save', type: 'checks', label: '', options: ['Save to my list for next time'] };
        let line, saveList = null;
        const pick = (r, list, key) => r.pick === '__custom' ? { custom: true, name: (r.cname || '').trim(), val: parseFloat(r.cprice) } : (() => { const f = list.find(x => x.id === r.pick); return { custom: false, name: f.name, val: f[key] }; })();
        if (type === 'wardrobe') {
            const r = await this.ask({ title: 'Add wardrobe wrapping', fields: [
                { name: 'doors', label: 'Number of doors / sides', type: 'number', step: '1', min: 0 },
                { name: 'sqm', label: 'Or square metres (only if you are not counting doors)', type: 'number', step: '0.01', min: 0 },
                { name: 'pick', type: 'select', label: 'Material', options: PRICING.materials.map(m => [m.id, `${m.name} - R${m.rate}/m²`]).concat([['__custom', 'Custom finish...']]) },
                { name: 'cname', label: 'Custom finish name (if Custom)' }, { name: 'cprice', label: 'Custom price per m² (if Custom)', type: 'number', step: '0.01', min: 0 },
                { name: 'colour', label: 'Colour / finish', required: true }, saveField], okText: 'Add' });
            if (!r) return;
            const mat = pick(r, PRICING.materials, 'rate'), d0 = parseInt(r.doors) || 0, sq0 = parseFloat(r.sqm) || 0;
            if (mat.custom && (!mat.name || !(mat.val >= 0))) { this.showError('Enter the custom finish name and price'); return; }
            const doors = d0 || Math.ceil(sq0 * PRICING.doorsPerSqm);
            if (!(doors > 0)) { this.showError('Enter the number of doors / sides'); return; }
            const sqm = d0 ? d0 / PRICING.doorsPerSqm : sq0;
            line = { service_type: type, description: S.name, colour: r.colour, qty: doors, unit: 'sides', unit_price: null, line_total: sqm * mat.val + doors * PRICING.installPerSide, details: { sqm, material: mat.name, rate: mat.val, custom: mat.custom, finish_name: mat.custom ? mat.name : undefined } };
            if (mat.custom && r.save.length) { this.addToList(PRICING.materials, mat.name, 'rate', mat.val); saveList = true; }
        } else if (type === 'appliance') {
            const r = await this.ask({ title: 'Add appliance', fields: [
                { name: 'pick', type: 'select', label: 'Appliance', options: PRICING.appliances.map(a => [a.id, `${a.name} - R${a.price}`]).concat([['__custom', 'Custom item...']]) },
                { name: 'cname', label: 'Custom item name (if Custom)' }, { name: 'cprice', label: 'Custom price per item (if Custom)', type: 'number', step: '0.01', min: 0 },
                { name: 'qty', label: 'Quantity', type: 'number', value: '1', min: 1, step: '1', required: true },
                { name: 'colour', label: 'Colour / finish', required: true }, saveField], okText: 'Add' });
            if (!r) return;
            const a = pick(r, PRICING.appliances, 'price'), qty = Math.max(1, parseInt(r.qty) || 1);
            if (a.custom && (!a.name || !(a.val >= 0))) { this.showError('Enter the custom item name and price'); return; }
            line = { service_type: type, description: a.name, colour: r.colour, qty, unit: 'each', unit_price: a.val, line_total: a.val * qty, details: { custom: a.custom } };
            if (a.custom && r.save.length) { this.addToList(PRICING.appliances, a.name, 'price', a.val); saveList = true; }
        } else if (type === 'countertop') {
            const r = await this.ask({ title: 'Add countertop wrapping', message: `Installation is R${PRICING.countertopInstall} per m² on the same total. Enter the final total m².`, fields: [
                { name: 'pick', type: 'select', label: 'Finish', options: PRICING.countertopFinishes.map(f => [f.id, `${f.name} - R${f.price}/m²`]).concat([['__custom', 'Custom finish...']]) },
                { name: 'cname', label: 'Custom finish name (if Custom)' }, { name: 'cprice', label: 'Custom material price per m² (if Custom)', type: 'number', step: '0.01', min: 0 },
                { name: 'area', label: 'Total m² (final, including excess)', type: 'number', step: '0.01', min: 0, required: true },
                { name: 'detail', label: 'Colour / pattern name (optional)' }, saveField], okText: 'Add' });
            if (!r) return;
            const f = pick(r, PRICING.countertopFinishes, 'price'), area = parseFloat(r.area);
            if (f.custom && (!f.name || !(f.val >= 0))) { this.showError('Enter the custom finish name and price'); return; }
            if (!(area > 0)) { this.showError('Enter the total m²'); return; }
            line = { service_type: type, description: S.name, colour: [f.name, (r.detail || '').trim()].filter(Boolean).join(' - '), qty: area, unit: 'm²', unit_price: f.val + PRICING.countertopInstall, line_total: round2(area * (f.val + PRICING.countertopInstall)), details: { rate: f.val, install: PRICING.countertopInstall, finish: f.name, custom: f.custom } };
            if (f.custom && r.save.length) { this.addToList(PRICING.countertopFinishes, f.name, 'price', f.val); saveList = true; }
        } else {
            const list = [{ id: 'standard', name: 'Standard', price: S.rate }, ...PRICING.finishes[type]];
            const r = await this.ask({ title: 'Add ' + S.name.toLowerCase(), message: 'Enter the total area, or list each window/wall as width x height in metres, one per line (for example 1.2 x 1.5). Sizes override the total area.', fields: [
                { name: 'pick', type: 'select', label: 'Finish', options: list.map(f => [f.id, `${f.name} - R${f.price}/m²`]).concat([['__custom', 'Custom finish...']]) },
                { name: 'cname', label: 'Custom finish name (if Custom)' }, { name: 'cprice', label: 'Custom price per m² (if Custom)', type: 'number', step: '0.01', min: 0 },
                { name: 'area', label: 'Total area (m²)', type: 'number', step: '0.01', min: 0 },
                { name: 'sizes', label: 'Or sizes (one per line)', multiline: true },
                { name: 'detail', label: 'Colour / film / pattern (optional)' }, saveField], okText: 'Add' });
            if (!r) return;
            const f = pick(r, list, 'price');
            if (f.custom && (!f.name || !(f.val >= 0))) { this.showError('Enter the custom finish name and price'); return; }
            let area = parseFloat(r.area) || 0;
            const sizes = [];
            for (const row of r.sizes.split('\n').map(s => s.trim()).filter(Boolean)) {
                const m = row.replace(/,/g, '.').match(/^(\d+(?:\.\d+)?)\s*[x×*]\s*(\d+(?:\.\d+)?)$/i);
                if (!m) { this.showError(`Could not read "${row}". Use width x height, for example 1.2 x 1.5`); return; }
                sizes.push([+m[1], +m[2]]);
            }
            if (sizes.length) area = sizes.reduce((s, [w, hh]) => s + w * hh, 0);
            if (!(area > 0)) { this.showError('Enter an area or at least one size'); return; }
            area = round2(area);
            const shown = (!f.custom && list.find(x => x.id === r.pick).id === 'standard') ? (r.detail || '').trim() : [f.name, (r.detail || '').trim()].filter(Boolean).join(' - ');
            line = { service_type: type, description: S.name, colour: shown || null, qty: area, unit: 'm²', unit_price: f.val, line_total: round2(area * f.val), details: { sizes, rate: f.val, custom: f.custom } };
            if (f.custom && r.save.length) { this.addToList(PRICING.finishes[type], f.name, 'price', f.val); saveList = true; }
        }
        this.serviceLines.push(line);
        this.renderServiceLines();
        this.onLinesChanged();
        if (saveList) await this.persistConfig();
    }

    removeServiceLine(i) { this.serviceLines.splice(i, 1); this.renderServiceLines(); this.onLinesChanged(); }

    onLinesChanged() {
        this.handleMaterialSelection();
        this.saveDraft();
        if (!this.serviceLines.length && !document.querySelector('input[name="material"]:checked')) { this.currentQuote = null; this.hideCalculateButton(); }
    }

    renderServiceLines() {
        document.getElementById('service-lines').innerHTML = this.serviceLines.map((l, i) => `<div class="custom-line-item"><span class="item-description">${esc(l.description)} - ${l.unit === 'each' ? 'x ' + l.qty : l.qty + ' ' + l.unit}${l.colour ? ' (' + esc(l.colour) + ')' : ''}</span><span class="item-amount">${fmtR(l.line_total)}</span><button type="button" class="remove-item-btn" aria-label="Remove" onclick="app.removeServiceLine(${i})">×</button></div>`).join('');
    }

    getMaterialName(value) {
        const m = PRICING.materials.find(x => x.id === value);
        if (value === '__custom') return this.customMaterial ? this.customMaterial.name : 'Custom finish';
        return m ? m.name : value;
    }

    displayQuoteResult(quote) {
        document.getElementById('result-doors').textContent = quote.totalSides;
        document.getElementById('result-sqm').textContent = quote.totalSqm.toFixed(1);
        document.getElementById('result-days').textContent = quote.projectDays;
        document.getElementById('result-material').textContent = quote.hasCab ? `${quote.materialName} (R${quote.materialRate}/m²)` : '-';
        document.getElementById('result-material-cost').textContent = quote.materialCost.toFixed(2);
        document.getElementById('result-installation').textContent = quote.installationFee.toFixed(2);
        document.getElementById('result-food-cost').textContent = quote.foodCost.toFixed(2);
        document.getElementById('result-transport-cost').textContent = quote.transportCost.toFixed(2);
        
        if (quote.customItemsTotal !== 0) {
            document.getElementById('custom-items-result').style.display = 'block';
            document.getElementById('result-custom-items').textContent = quote.customItemsTotal.toFixed(2);
        } else {
            document.getElementById('custom-items-result').style.display = 'none';
        }
        
        document.getElementById('vat-result').style.display = quote.vat ? 'block' : 'none';
        document.getElementById('result-vat').textContent = (quote.vat || 0).toFixed(2);
        document.getElementById('lines-result').style.display = quote.linesTotal ? 'block' : 'none';
        document.getElementById('result-lines').textContent = (quote.linesTotal || 0).toFixed(2);
        if (!this.depositTouched) document.getElementById('deposit-required').checked = quote.hasCab || !this.serviceLines.length || this.serviceLines.some(l => l.service_type !== 'appliance');
        document.getElementById('result-total').textContent = quote.totalCost.toFixed(2);

        document.getElementById('quote-result').style.display = 'block';

        // Store current quote for saving
        this.currentQuote = quote;
    }

    async saveQuote() {
        if (this.editingId) { return this.updateQuote(); }
        if (!this.currentUser || !this.currentQuote) {
            this.showError('No quote to save');
            return;
        }

        const quoteName = document.getElementById('quote-name-input').value.trim() ||
            `Quote ${new Date().toLocaleDateString('en-ZA')}`;
        const customerId = document.getElementById('customer-select').value || null;
        const status = document.getElementById('quote-status-select').value;
        const scheduledDate = document.getElementById('scheduled-date-input').value || null;

        // Show loading indicator
        this.showLoading('Saving quote...');

        // Disable save button to prevent double-clicks
        const saveBtn = document.getElementById('save-quote-btn');
        if (!saveBtn) {
            console.error('Save button not found!');
            return;
        }
        const originalText = saveBtn.textContent;
        saveBtn.disabled = true;
        saveBtn.textContent = 'Saving...';

        try {
            const { data: quoteData, error: quoteError } = await supabase
                .from('saved_quotes')
                .insert([{
                    user_id: this.currentUser.id,
                    customer_id: customerId,
                    doors: this.currentQuote.totalSides,
                    square_metres: this.currentQuote.totalSqm,
                    project_days: this.currentQuote.projectDays,
                    material_name: this.currentQuote.materialName,
                    material_rate: this.currentQuote.materialRate,
                    material_cost: this.currentQuote.materialCost,
                    installation_fee: this.currentQuote.installationFee,
                    food_cost: this.currentQuote.foodCost,
                    transport_cost: this.currentQuote.transportCost,
                    custom_items_total: this.currentQuote.customItemsTotal || 0,
                    total_cost: this.currentQuote.totalCost,
                    quote_name: quoteName,
                    status: status,
                    scheduled_date: scheduledDate,
                    deposit_required: document.getElementById('deposit-required').checked,
                    vat_enabled: document.getElementById('vat-toggle').checked,
                    vat_amount: this.currentQuote.vat || 0
                }])
                .select();

            if (quoteError) {
                this.hideLoading();
                this.showError('Failed to save quote: ' + quoteError.message);
                saveBtn.disabled = false;
                saveBtn.textContent = originalText;
                return;
            }

            const quoteId = quoteData[0].id;
            const warnings = [];
            const failQuote = async what => { await supabase.from('saved_quotes').delete().eq('id', quoteId); throw new Error('Could not save ' + what + ', so the quote was not saved. Please try again.'); };

            // Save custom line items if any
            if (this.customLineItems.length > 0) {
                const lineItemsToInsert = this.customLineItems.map(item => ({
                    quote_id: quoteId,
                    description: item.description,
                    amount: item.amount
                }));

                const { error: itemsError } = await supabase
                    .from('custom_line_items')
                    .insert(lineItemsToInsert);

                if (itemsError) {
                    await failQuote('the additional charges');
                }
            }

            // Save service lines (cabinet part + other services)
            const q = this.currentQuote, kind = 'kitchen', rows = [];
            if (q.hasCab) rows.push({ service_type: kind, description: SERVICES[kind].name, colour: document.getElementById('cabinet-colour').value.trim() || null, qty: q.doors, unit: 'sides', unit_price: null, line_total: q.materialCost + q.installationFee, details: { sqm: q.squareMetres, material: q.materialName, rate: q.materialRate, custom: !!q.custom, finish_name: q.custom ? q.materialName : undefined } });
            this.serviceLines.forEach(l => rows.push(l));
            if (rows.length) {
                const { error: lerr } = await supabase.from('quote_lines').insert(rows.map((r, i) => ({ ...r, quote_id: quoteId, position: i })));
                if (lerr) await failQuote('the service lines');
            }

            // Upload photos if any
            if (this.uploadedPhotos.length > 0) {
                const photoRecords = await this.uploadPhotosToStorage(quoteId);
                if (photoRecords.length < this.uploadedPhotos.length) warnings.push('some photos');
                
                if (photoRecords.length > 0) {
                    const photosToInsert = photoRecords.map(photo => ({
                        quote_id: quoteId,
                        ...photo
                    }));

                    const { error: photosError } = await supabase
                        .from('quote_photos')
                        .insert(photosToInsert);

                    if (photosError) {
                        warnings.push('photos');
                    }
                }
            }

            // Hide loading and show success
            this.hideLoading();
            if (warnings.length) this.showError(`Quote saved, but not saved: ${warnings.join(', ')}. Open the quote to check.`); else this.showSuccess('Quote saved successfully!');
            
            if (!warnings.length) this.resetQuote();
            
            // Re-enable save button
            saveBtn.disabled = false;
            saveBtn.textContent = originalText;
            
            // Redirect to saved quotes after a brief delay
            setTimeout(() => {
                this.showSavedQuotes();
            }, 1000);
        } catch (error) {
            // Hide loading and show error
            console.error('Save error caught:', error);
            this.hideLoading();
            this.showError('Failed to save quote. Please try again.');
            
            // Re-enable save button
            saveBtn.disabled = false;
            saveBtn.textContent = originalText;
        }
    }

    // Customer Management Methods
    async loadCustomers() {
        if (!this.currentUser) return;

        try {
            const { data, error } = await supabase
                .from('customers')
                .select('*')
                .eq('user_id', this.currentUser.id)
                .order('name', { ascending: true });

            if (error) {
                this.showError('Failed to load customers: ' + error.message);
                return;
            }

            this.customers = data || [];
            this.filteredCustomers = [...this.customers];
            this.renderCustomers();
        } catch (error) {
            this.showError('Failed to load customers. Please try again.');
        }
    }

    populateCustomerDropdown() {
        const select = document.getElementById('customer-select');
        const prev = select.value;
        select.innerHTML = '<option value="">-- New Customer --</option>';
        
        this.customers.forEach(customer => {
            const option = document.createElement('option');
            option.value = customer.id;
            option.textContent = customer.name;
            select.appendChild(option);
        });
        select.value = prev;
        this.handleCustomerSelection();
    }

    renderCustomers() {
        const container = document.getElementById('customers-list');
        const noCustomersMessage = document.getElementById('no-customers-message');

        if (this.customers.length === 0) {
            container.innerHTML = '';
            noCustomersMessage.classList.remove('hidden');
            return;
        }

        noCustomersMessage.classList.add('hidden');

        if (this.filteredCustomers.length === 0) {
            container.innerHTML = `
                <div class="no-results-message">
                    <p>No customers match your search.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = this.filteredCustomers.map(customer => `
            <div class="customer-item">
                <div class="customer-header">
                    <div class="customer-name">${esc(customer.name)}</div>
                    <div class="customer-actions">
                        <button class="edit-customer-btn" onclick="app.editCustomer('${customer.id}')">Edit</button>
                        <button class="delete-customer-btn" onclick="app.deleteCustomer('${customer.id}')">Delete</button>
                    </div>
                </div>
                <div class="customer-details">
                    ${customer.phone ? `<p>📞 ${esc(customer.phone)}</p>` : ''}
                    ${customer.email ? `<p>📧 ${esc(customer.email)}</p>` : ''}
                    ${customer.address ? `<p>📍 ${esc(customer.address)}</p>` : ''}
                    ${customer.notes ? `<p>📝 ${esc(customer.notes)}</p>` : ''}
                </div>
            </div>
        `).join('');
    }

    filterCustomers() {
        const searchTerm = document.getElementById('customer-search').value.toLowerCase();
        
        this.filteredCustomers = this.customers.filter(customer => {
            return customer.name.toLowerCase().includes(searchTerm) ||
                   (customer.phone && customer.phone.includes(searchTerm)) ||
                   (customer.email && customer.email.toLowerCase().includes(searchTerm));
        });
        
        this.renderCustomers();
    }

    showCustomerModal(customerId = null) {
        const modal = document.getElementById('customer-modal');
        const title = document.getElementById('customer-modal-title');
        
        if (customerId) {
            const customer = this.customers.find(c => c.id === customerId);
            if (customer) {
                title.textContent = 'Edit Customer';
                document.getElementById('customer-id').value = customer.id;
                document.getElementById('customer-name').value = customer.name;
                document.getElementById('customer-phone').value = customer.phone || '';
                document.getElementById('customer-email').value = customer.email || '';
                document.getElementById('customer-address').value = customer.address || '';
                document.getElementById('customer-notes').value = customer.notes || '';
            }
        } else {
            title.textContent = 'Add Customer';
            document.getElementById('customer-form').reset();
            document.getElementById('customer-id').value = '';
        }
        
        modal.classList.remove('hidden');
    }

    hideCustomerModal() {
        document.getElementById('customer-modal').classList.add('hidden');
        document.getElementById('customer-form').reset();
    }

    async saveCustomer(e) {
        e.preventDefault();
        
        const customerId = document.getElementById('customer-id').value;
        const customerData = {
            name: document.getElementById('customer-name').value.trim(),
            phone: document.getElementById('customer-phone').value.trim() || null,
            email: document.getElementById('customer-email').value.trim() || null,
            address: document.getElementById('customer-address').value.trim() || null,
            notes: document.getElementById('customer-notes').value.trim() || null
        };

        if (!customerData.name) {
            this.showError('Customer name is required');
            return;
        }

        try {
            if (customerId) {
                // Update existing customer
                const { error } = await supabase
                    .from('customers')
                    .update(customerData)
                    .eq('id', customerId);

                if (error) {
                    this.showError('Failed to update customer: ' + error.message);
                    return;
                }

                this.showSuccess('Customer updated successfully!');
            } else {
                // Create new customer
                const { error } = await supabase
                    .from('customers')
                    .insert([{
                        ...customerData,
                        user_id: this.currentUser.id
                    }]);

                if (error) {
                    this.showError('Failed to create customer: ' + error.message);
                    return;
                }

                this.showSuccess('Customer created successfully!');
            }

            this.hideCustomerModal();
            await this.loadCustomers();
            this.populateCustomerDropdown();
        } catch (error) {
            this.showError('Failed to save customer. Please try again.');
        }
    }

    editCustomer(customerId) {
        this.showCustomerModal(customerId);
    }

    async deleteCustomer(customerId) {
        if (!await this.confirmBox('Are you sure you want to delete this customer? This will not delete their quotes.')) return;

        try {
            const { error} = await supabase
                .from('customers')
                .delete()
                .eq('id', customerId);

            if (error) {
                this.showError('Failed to delete customer: ' + error.message);
                return;
            }

            this.showSuccess('Customer deleted successfully!');
            await this.loadCustomers();
            this.populateCustomerDropdown();
        } catch (error) {
            this.showError('Failed to delete customer. Please try again.');
        }
    }

    // Photo Upload Methods
    async handlePhotoUpload(event) {
        const files = await Promise.all(Array.from(event.target.files).map(f => this.compressImage(f)));
        if (files.length === 0) return;

        for (const file of files) {
            if (file.size > 10 * 1024 * 1024) {
                this.showError(`${file.name} is too large. Max size is 10MB.`);
                continue;
            }

            this.uploadedPhotos.push({
                file: file,
                preview: URL.createObjectURL(file),
                name: file.name,
                size: file.size
            });
        }

        this.renderPhotoPreview();
        event.target.value = ''; // Reset input
    }

    renderPhotoPreview() {
        const container = document.getElementById('photo-preview-list');
        
        if (this.uploadedPhotos.length === 0) {
            container.innerHTML = '';
            return;
        }

        container.innerHTML = this.uploadedPhotos.map((photo, index) => `
            <div class="photo-preview-item">
                <img src="${photo.preview}" alt="${esc(photo.name)}">
                <div class="photo-info">
                    <span class="photo-name">${esc(photo.name)}</span>
                    <span class="photo-size">${(photo.size / 1024).toFixed(1)} KB</span>
                </div>
                <button class="remove-photo-btn" onclick="app.removePhoto(${index})">×</button>
            </div>
        `).join('');
    }

    removePhoto(index) {
        URL.revokeObjectURL(this.uploadedPhotos[index].preview);
        this.uploadedPhotos.splice(index, 1);
        this.renderPhotoPreview();
    }

    async uploadPhotosToStorage(quoteId) {
        if (this.uploadedPhotos.length === 0) return [];

        const uploadedUrls = [];

        for (const photo of this.uploadedPhotos) {
            // Use user ID in path for RLS policies
            const fileName = `${this.currentUser.id}/${quoteId}/${Date.now()}_${photo.name}`;
            
            try {
                const { data, error } = await supabase.storage
                    .from('quote-photos')
                    .upload(fileName, photo.file, {
                        cacheControl: '3600',
                        upsert: false
                    });

                if (error) {
                    console.error('Photo upload error:', error);
                    this.showError(`Failed to upload ${photo.name}: ${error.message}`);
                    continue;
                }

                const { data: { publicUrl } } = supabase.storage
                    .from('quote-photos')
                    .getPublicUrl(fileName);

                uploadedUrls.push({
                    photo_url: publicUrl,
                    photo_name: photo.name,
                    file_size: photo.size
                });
            } catch (error) {
                console.error('Photo upload failed:', error);
                this.showError(`Failed to upload ${photo.name}`);
            }
        }

        return uploadedUrls;
    }

    // Calendar Methods
    initializeCalendar() {
        const monthSelect = document.getElementById('calendar-month-select');
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        monthSelect.value = `${year}-${month}`;
    }

    renderCalendar() {
        const monthSelect = document.getElementById('calendar-month-select');
        const statusFilter = document.getElementById('calendar-status-filter').value;
        const selectedMonth = new Date(monthSelect.value + '-01');
        
        const scheduledQuotes = this.savedQuotes.filter(quote => {
            if (!quote.scheduled_date) return false;
            
            // Exclude completed projects from calendar
            if (quote.status === 'completed') return false;
            
            const quoteDate = new Date(quote.scheduled_date);
            const sameMonth = quoteDate.getMonth() === selectedMonth.getMonth() &&
                            quoteDate.getFullYear() === selectedMonth.getFullYear();
            
            if (!sameMonth) return false;
            
            if (statusFilter === 'accepted') return quote.status === 'accepted';
            
            return true;
        });

        this.renderScheduledQuotesList(scheduledQuotes, selectedMonth);
        const [cy, cm] = monthSelect.value.split('-').map(Number);
        this.renderCalendarGrid(cy, cm, statusFilter);
    }

    renderScheduledQuotesList(quotes, month) {
        const container = document.getElementById('scheduled-quotes-list');
        
        if (quotes.length === 0) {
            container.innerHTML = `
                <div class="no-scheduled-quotes">
                    <p>No scheduled projects for ${month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p>
                </div>
            `;
            return;
        }

        // Group by date
        const groupedByDate = {};
        quotes.forEach(quote => {
            const date = quote.scheduled_date;
            if (!groupedByDate[date]) {
                groupedByDate[date] = [];
            }
            groupedByDate[date].push(quote);
        });

        // Sort dates
        const sortedDates = Object.keys(groupedByDate).sort();

        container.innerHTML = `
            <h3>Scheduled Projects - ${month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</h3>
            ${sortedDates.map(date => {
                const dateObj = new Date(date + 'T00:00:00');
                const dayQuotes = groupedByDate[date];
                
                return `
                    <div class="calendar-day-group">
                        <div class="calendar-day-header">
                            <span class="calendar-date">${dateObj.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</span>
                            <span class="calendar-count">${dayQuotes.length} project${dayQuotes.length > 1 ? 's' : ''}</span>
                        </div>
                        <div class="calendar-day-quotes">
                            ${dayQuotes.map(quote => `
                                <div class="calendar-quote-item">
                                    <div class="calendar-quote-info">
                                        <span class="calendar-quote-name">${esc(quote.quote_name)}</span>
                                        <span class="status-badge status-${quote.status}">${this.getStatusLabel(quote.status)}</span>
                                    </div>
                                    <div class="calendar-quote-details">
                                        <span>${quote.doors} doors</span>
                                        <span>${fmtR(parseFloat(quote.total_cost))}</span>
                                    </div>
                                    <button class="view-quote-btn" onclick="app.viewQuoteFromCalendar('${quote.id}')">View Details</button>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                `;
            }).join('')}
        `;
    }

    viewQuoteFromCalendar(quoteId) { this.viewQuoteDetails(quoteId); }

    // History Methods
    renderHistory() {
        const completedQuotes = this.savedQuotes.filter(q => q.status === 'completed');
        this.filteredHistory = [...completedQuotes];
        this.displayHistory();
    }

    filterHistory() {
        const searchTerm = document.getElementById('history-search').value.toLowerCase();
        const dateFilter = document.getElementById('history-date-filter').value;
        
        const completedQuotes = this.savedQuotes.filter(q => q.status === 'completed');
        
        this.filteredHistory = completedQuotes.filter(quote => {
            // Search filter
            const matchesSearch = !searchTerm ||
                quote.quote_name.toLowerCase().includes(searchTerm) ||
                quote.material_name.toLowerCase().includes(searchTerm);
            
            // Date filter
            const matchesDate = this.matchesHistoryDateFilter(quote.completed_at || quote.updated_at || quote.created_at, dateFilter);
            
            return matchesSearch && matchesDate;
        });
        
        this.displayHistory();
    }

    matchesHistoryDateFilter(dateString, filter) {
        if (!filter) return true;
        
        const quoteDate = new Date(dateString);
        const now = new Date();
        
        switch (filter) {
            case 'week':
                const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                return quoteDate >= weekAgo;
            case 'month':
                const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
                return quoteDate >= monthAgo;
            case '3months':
                const threeMonthsAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
                return quoteDate >= threeMonthsAgo;
            case 'year':
                return quoteDate.getFullYear() === now.getFullYear();
            default:
                return true;
        }
    }

    displayHistory() {
        const container = document.getElementById('history-list');
        const noHistoryMessage = document.getElementById('no-history-message');
        
        // Calculate stats
        const totalCompleted = this.filteredHistory.length;
        const totalRevenue = this.filteredHistory.reduce((sum, q) => sum + parseFloat(q.total_cost), 0);
        const avgProjectValue = totalCompleted > 0 ? totalRevenue / totalCompleted : 0;
        
        document.getElementById('total-completed').textContent = totalCompleted;
        document.getElementById('total-revenue').textContent = `${fmtR(totalRevenue)}`;
        document.getElementById('avg-project-value').textContent = `${fmtR(avgProjectValue)}`;
        const all = this.savedQuotes, num = v => parseFloat(v) || 0;
        const decided = all.filter(q => ['accepted', 'completed', 'rejected'].includes(q.status));
        const won = decided.filter(q => q.status !== 'rejected').length;
        document.getElementById('win-rate').textContent = decided.length ? Math.round(won / decided.length * 100) + '%' : '-';
        document.getElementById('pipeline-value').textContent = fmtR(all.filter(q => q.status === 'pending' || q.status === 'accepted').reduce((s, q) => s + num(q.total_cost), 0));
        document.getElementById('stat-outstanding').textContent = fmtR(all.filter(q => q.status === 'accepted' || q.status === 'completed').reduce((s, q) => s + Math.max(0, num(q.total_cost) - num(q.deposit_paid) - num(q.final_payment_paid)), 0));
        
        if (this.filteredHistory.length === 0) {
            container.innerHTML = '';
            noHistoryMessage.classList.remove('hidden');
            return;
        }
        
        noHistoryMessage.classList.add('hidden');
        
        container.innerHTML = this.filteredHistory.map(quote => `
            <div class="history-item">
                <div class="history-header">
                    <div class="history-title">${esc(quote.quote_name)}${this.jobBadges(quote)}${this.profitLine(quote)}</div>
                    <div class="history-date">Completed: ${new Date(quote.completed_at || quote.updated_at || quote.created_at).toLocaleDateString('en-ZA')}</div>
                </div>
                
                <div class="history-details">
                    <div class="history-detail">
                        <span>📅 Scheduled:</span>
                        <span>${quote.scheduled_date ? new Date(quote.scheduled_date).toLocaleDateString('en-ZA') : 'Not scheduled'}</span>
                    </div>
                    <div class="history-detail">
                        <span>🚪 Doors:</span>
                        <span>${quote.doors}</span>
                    </div>
                    <div class="history-detail">
                        <span>📐 Square Metres:</span>
                        <span>${quote.square_metres}</span>
                    </div>
                    <div class="history-detail">
                        <span>🎨 Material:</span>
                        <span>${esc(quote.material_name)}</span>
                    </div>
                    <div class="history-detail">
                        <span>💰 Total:</span>
                        <span class="history-total">${fmtR(parseFloat(quote.total_cost))}</span>
                    </div>
                    <div class="history-detail">
                        <span>💳 Payment:</span>
                        <span class="payment-badge payment-${quote.payment_status || 'unpaid'}">${this.getPaymentStatusLabel(quote.payment_status)}</span>
                    </div>
                </div>
                
                <div class="history-actions">
                    <button class="view-history-btn" onclick="app.viewHistoryDetails('${quote.id}')">View Full Details</button>
                    <button class="view-history-btn" onclick="app.editCosts('${quote.id}')">💰 Costs</button>
                    <button class="export-history-btn" onclick="app.exportSingleQuote('${quote.id}')">Export PDF</button>
                    ${quote.invoice_number ? `<button class="invoice-history-btn" onclick="app.generateInvoice('${quote.id}')">View Invoice</button>` : ''}
                    <button class="delete-history-btn" onclick="app.deleteCompletedProject('${quote.id}')">🗑️ Delete</button>
                </div>
            </div>
        `).join('');
    }

    getPaymentStatusLabel(status) {
        const labels = {
            'paid': 'Fully Paid',
            'partial': 'Partially Paid',
            'unpaid': 'Unpaid'
        };
        return labels[status] || 'Unpaid';
    }

    viewHistoryDetails(quoteId) { this.viewQuoteDetails(quoteId); }

    clearHistoryFilters() {
        document.getElementById('history-search').value = '';
        document.getElementById('history-date-filter').value = '';
        this.renderHistory();
    }

    async deleteCompletedProject(quoteId) {
        const quote = this.savedQuotes.find(q => q.id === quoteId);
        if (!quote) return;

        if (!await this.confirmBox(`Are you sure you want to permanently delete "${quote.quote_name}"?\n\nThis will delete:\n- The quote\n- All photos\n- All custom line items\n- Invoice records\n\nThis action cannot be undone.`)) {
            return;
        }

        try {
            // Delete the quote (cascade will handle photos and line items)
            const { error } = await supabase
                .from('saved_quotes')
                .delete()
                .eq('id', quoteId);

            if (error) {
                this.showError('Failed to delete project: ' + error.message);
                return;
            }

            this.showSuccess('Completed project deleted successfully!');
            await this.loadSavedQuotes();
            this.renderHistory();
        } catch (error) {
            this.showError('Failed to delete project. Please try again.');
        }
    }

    // Invoice Methods
    async generateInvoice(quoteId) {
        const quote = this.savedQuotes.find(q => q.id === quoteId);
        if (!quote) return;

        if (quote.status !== 'accepted' && quote.status !== 'completed') {
            if (!await this.confirmBox('This quote is not accepted yet. Generate invoice anyway?')) {
                return;
            }
        }

        // Generate invoice number if not exists
        let invoiceNumber = quote.invoice_number;
        if (!invoiceNumber) {
            const { data: invNo, error: noErr } = await supabase.rpc('next_doc_no', { p_kind: 'invoice' });
            invoiceNumber = (noErr || !invNo) ? `INV-${Date.now()}` : invNo;
            
            const { error } = await supabase
                .from('saved_quotes')
                .update({ invoice_number: invoiceNumber })
                .eq('id', quoteId);

            if (error) {
                this.showError('Failed to generate invoice number');
                return;
            }
        }

        // Show invoice modal or generate PDF
        this.showInvoiceModal(quote, invoiceNumber);
    }

    showInvoiceModal(quote, invoiceNumber) {
        const depositAmount = (quote.total_cost * 0.5).toFixed(2);
        const remainingAmount = (parseFloat(quote.total_cost) - (parseFloat(quote.deposit_paid) || 0) - (parseFloat(quote.final_payment_paid) || 0)).toFixed(2);

        const modalHTML = `
            <div class="modal-overlay" id="invoice-modal">
                <div class="modal-content invoice-modal-content">
                    <div class="modal-header">
                        <h2 class="modal-title">Invoice: ${esc(invoiceNumber)}</h2>
                        <button class="close-modal-btn" onclick="app.closeInvoiceModal()">&times;</button>
                    </div>
                    <div class="invoice-details">
                        <h3>${esc(quote.quote_name)}</h3>
                        <p><strong>Total Amount:</strong> ${fmtR(parseFloat(quote.total_cost))}</p>
                        <p><strong>50% Deposit:</strong> R${depositAmount}</p>
                        <p><strong>Deposit Paid:</strong> ${fmtR((quote.deposit_paid || 0))}</p>
                        <p><strong>Final Payment Paid:</strong> ${fmtR((quote.final_payment_paid || 0))}</p>
                        <p class="remaining-amount"><strong>Amount Due:</strong> R${remainingAmount}</p>
                        <div id="payment-ledger"></div>
                        
                        <div class="payment-actions">
                            <h4>Record Payment:</h4>
                            <input type="number" id="payment-amount" placeholder="Amount" step="0.01" min="0">
                            <select id="payment-type">
                                <option value="deposit">Deposit Payment</option>
                                <option value="final">Final Payment</option>
                            </select>
                            <select id="payment-method"><option value="eft">EFT</option><option value="cash">Cash</option><option value="card">Card</option><option value="other">Other</option></select>
                            <input type="date" id="payment-date" value="${new Date().toLocaleDateString('en-CA')}">
                            <input type="text" id="payment-ref" placeholder="Reference (optional)">
                            <button onclick="app.recordPayment('${quote.id}')" class="modal-save-btn">Record Payment</button>
                        </div>
                    </div>
                    <div class="modal-actions">
                        <button onclick="app.exportInvoicePDF('${quote.id}')" class="modal-save-btn">Export Invoice PDF</button>
                        <button onclick="app.closeInvoiceModal()" class="modal-cancel-btn">Close</button>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', modalHTML);
        this.loadLedger(quote.id);
    }

    closeInvoiceModal() {
        const modal = document.getElementById('invoice-modal');
        if (modal) modal.remove();
    }

    async recordPayment(quoteId) {
        const amount = parseFloat(document.getElementById('payment-amount').value);
        const paymentType = document.getElementById('payment-type').value;

        if (isNaN(amount) || amount <= 0) {
            this.showError('Please enter a valid payment amount');
            return;
        }

        const quote = this.savedQuotes.find(q => q.id === quoteId);
        if (!quote) return;

        const updateData = {};
        
        if (paymentType === 'deposit') {
            updateData.deposit_paid = (parseFloat(quote.deposit_paid) || 0) + amount;
        } else {
            updateData.final_payment_paid = (parseFloat(quote.final_payment_paid) || 0) + amount;
        }

        // Update payment status
        const totalPaid = (parseFloat(quote.deposit_paid) || 0) + (parseFloat(quote.final_payment_paid) || 0) + amount;
        if (totalPaid >= parseFloat(quote.total_cost)) {
            updateData.payment_status = 'paid';
        } else if (totalPaid > 0) {
            updateData.payment_status = 'partial';
        }

        try {
            const { error } = await supabase
                .from('payments')
                .insert({ quote_id: quoteId, kind: paymentType === 'deposit' ? 'deposit' : 'final', amount, method: document.getElementById('payment-method').value, paid_on: document.getElementById('payment-date').value || new Date().toLocaleDateString('en-CA'), reference: document.getElementById('payment-ref').value.trim() || null });

            if (error) {
                this.showError('Failed to record payment: ' + error.message);
                return;
            }

            this.showSuccess('Payment recorded successfully!');
            if (paymentType === 'deposit' && quote.status === 'accepted' && ['quote', 'accepted', 'deposit_requested', null, undefined].includes(quote.job_stage)) {
                await supabase.from('saved_quotes').update({ job_stage: 'deposit_received' }).eq('id', quoteId);
            } else if (totalPaid >= parseFloat(quote.total_cost) - 0.005 && quote.job_stage === 'awaiting_payment') {
                await supabase.from('saved_quotes').update({ status: 'completed', job_stage: 'complete', completed_at: new Date().toISOString() }).eq('id', quoteId);
                this.showSuccess('Paid in full: job moved to Complete');
            }
            this.closeInvoiceModal();
            await this.loadSavedQuotes();
        } catch (error) {
            this.showError('Failed to record payment. Please try again.');
        }
    }

    async exportInvoicePDF(quoteId) {
        const quote = this.savedQuotes.find(q => q.id === quoteId);
        if (!quote) { this.showError('Quote not found'); return; }
        const b = quote.bill_to || {};
        let cu = this.customers.find(x => x.id === quote.customer_id);
        if (!cu && quote.customer_id) {
            const { data } = await supabase.from('customers').select('*').eq('id', quote.customer_id).single();
            cu = data;
        }
        let c;
        if (cu) c = { name: cu.name, phone: cu.phone || b.phone, email: cu.email || b.email, address: cu.address || b.address, colour: b.colour };
        else if (b.name) c = { ...b };
        else {
            const r = await this.ask({ title: 'Customer details for invoice', fields: [
                { name: 'name', label: 'Customer name', required: true },
                { name: 'phone', label: 'Phone (optional)', type: 'tel' },
                { name: 'email', label: 'Email (optional)', type: 'email' },
                { name: 'address', label: 'Address (optional)', multiline: true }], okText: 'Create invoice PDF' });
            if (!r) return;
            c = r;
            quote.bill_to = { name: r.name, address: r.address, phone: r.phone, email: r.email };
            supabase.from('saved_quotes').update({ bill_to: quote.bill_to }).eq('id', quote.id).then(() => {}, () => {});
        }
        await this.buildPDF('invoice', quote, c);
    }

    async loadSavedQuotes() {
        if (!this.currentUser) return;

        try {
            const { data, error } = await supabase
                .from('saved_quotes')
                .select('*')
                .eq('user_id', this.currentUser.id)
                .order('created_at', { ascending: false });

            if (error) {
                this.showError('Failed to load saved quotes: ' + error.message);
                return;
            }

            this.savedQuotes = data || [];
            await this.loadJobMeta();
            this.updateFollowUpCount();
            // Exclude completed quotes from saved quotes view
            this.filteredQuotes = this.savedQuotes.filter(q => q.status !== 'completed');
            this.renderSavedQuotes();
        } catch (error) {
            this.showError('Failed to load saved quotes. Please try again.');
        }
    }

    renderSavedQuotes() {
        if (this.savedView === 'board') this.renderBoard();
        const container = document.getElementById('saved-quotes-list');
        const noQuotesMessage = document.getElementById('no-quotes-message');

        // Show results count
        const resultsCount = document.querySelector('.results-count') || document.createElement('div');
        resultsCount.className = 'results-count';

        if (this.savedQuotes.length === 0) {
            container.innerHTML = '';
            noQuotesMessage.classList.remove('hidden');
            resultsCount.textContent = '';
            return;
        }

        noQuotesMessage.classList.add('hidden');

        // Update results count
        const totalQuotes = this.savedQuotes.length;
        const filteredCount = this.filteredQuotes.length;
        resultsCount.textContent = filteredCount === totalQuotes ?
            `Showing ${totalQuotes} quote${totalQuotes !== 1 ? 's' : ''}` :
            `Showing ${filteredCount} of ${totalQuotes} quote${totalQuotes !== 1 ? 's' : ''}`;

        if (!document.querySelector('.results-count')) {
            container.parentNode.insertBefore(resultsCount, container);
        }

        if (this.filteredQuotes.length === 0) {
            container.innerHTML = `
                <div class="no-results-message">
                    <p>No quotes match your current filters.</p>
                    <button onclick="app.clearFilters()" class="clear-filters-btn">Clear Filters</button>
                </div>
            `;
            return;
        }

        container.innerHTML = this.filteredQuotes.map(quote => `
            <div class="saved-quote-item" data-quote-id="${quote.id}">
                <div class="quote-header">
                    <div class="quote-title-row">
                        <div class="quote-title">${esc(quote.quote_name)}</div>
                        <span class="status-badge status-${quote.status || 'pending'}">${this.getStatusLabel(quote.status || 'pending')}</span>
                    </div>
                    <div class="quote-date">${quote.quote_no ? esc(quote.quote_no) + ' · ' : ''}${this.customerLabel(quote)}${new Date(quote.created_at).toLocaleDateString('en-ZA')}</div>
                    ${this.jobBadges(quote)}
                </div>
                
                <div class="quote-summary">
                    <div class="quote-detail">
                        <span>Doors/Sides:</span>
                        <span>${quote.doors}</span>
                    </div>
                    <div class="quote-detail">
                        <span>Square Metres:</span>
                        <span>${quote.square_metres}</span>
                    </div>
                    <div class="quote-detail">
                        <span>Material:</span>
                        <span>${esc(quote.material_name)}</span>
                    </div>
                    <div class="quote-detail">
                        <span>Duration:</span>
                        <span>1 - ${quote.project_days} day(s)</span>
                    </div>
                    ${quote.scheduled_date ? `
                    <div class="quote-detail scheduled-date-detail">
                        <span>📅 Scheduled:</span>
                        <span>${new Date(quote.scheduled_date).toLocaleDateString('en-ZA')}</span>
                    </div>
                    ` : ''}
                </div>
                
                <div class="quote-total">
                    Total: ${fmtR(parseFloat(quote.total_cost))}
                    ${quote.payment_status && quote.payment_status !== 'unpaid' ? `
                        <span class="payment-badge payment-${quote.payment_status}">${quote.payment_status === 'paid' ? 'Paid' : 'Partial'}</span>
                    ` : ''}
                </div>
                
                <div class="quote-actions-saved">
                    <button class="view-details-btn" onclick="app.viewQuoteDetails('${quote.id}')">👁️ View Details</button>
                    <select class="status-change-select" onchange="app.changeQuoteStatus('${quote.id}', this.value)">
                        <option value="">Change Status...</option>
                        <option value="pending" ${quote.status === 'pending' ? 'disabled' : ''}>Pending</option>
                        <option value="accepted" ${quote.status === 'accepted' ? 'disabled' : ''}>Accepted</option>
                        <option value="rejected" ${quote.status === 'rejected' ? 'disabled' : ''}>Rejected</option>
                        <option value="completed" ${quote.status === 'completed' ? 'disabled' : ''}>Completed</option>
                    </select>
                    <button class="view-details-btn" onclick="app.editFullQuote('${quote.id}')">✏️ Edit</button><button class="view-details-btn" onclick="app.duplicateQuote('${quote.id}')">📋 Duplicate</button>
                    ${quote.status === 'accepted' ? `<button class="view-details-btn" onclick="app.openPlanJob('${quote.id}')">📅 ${quote.scheduled_date ? 'Plan Job' : 'Schedule Job'}</button>` : ''}
                    <button class="invoice-btn" onclick="app.generateInvoice('${quote.id}')">💰 Invoice</button>
                    <button class="export-individual-btn" onclick="app.exportSingleQuote('${quote.id}')">Export PDF</button>
                    <button class="edit-quote-btn" onclick="app.editQuote('${quote.id}')">Edit Name</button>
                    <button class="delete-quote-btn" onclick="app.deleteQuote('${quote.id}')">Delete</button>
                </div>
            </div>
        `).join('');
    }

    getStatusLabel(status) {
        const labels = {
            'pending': 'Pending',
            'accepted': 'Accepted',
            'rejected': 'Rejected',
            'completed': 'Completed'
        };
        return labels[status] || 'Pending';
    }

    async viewQuoteDetails(quoteId) {
        const quote = this.savedQuotes.find(q => q.id === quoteId);
        if (!quote) return;

        // Load photos for this quote
        const { data: photos, error: photosError } = await supabase
            .from('quote_photos')
            .select('*')
            .eq('quote_id', quoteId)
            .order('uploaded_at', { ascending: true });

        // Load custom line items
        const { data: customItems, error: itemsError } = await supabase
            .from('custom_line_items')
            .select('*')
            .eq('quote_id', quoteId);

        // Load customer info if linked
        let customer = null;
        if (quote.customer_id) {
            const { data: customerData } = await supabase
                .from('customers')
                .select('*')
                .eq('id', quote.customer_id)
                .single();
            customer = customerData;
        }

        const sp = photos || [];
        if (sp.length) {
            const paths = sp.map(p => decodeURIComponent((String(p.photo_url).split('/quote-photos/')[1] || '').split('?')[0]));
            const { data: signed } = await supabase.storage.from('quote-photos').createSignedUrls(paths, 3600);
            sp.forEach((p, i) => { if (signed && signed[i] && signed[i].signedUrl) p.photo_url = signed[i].signedUrl; });
        }
        this.showQuoteDetailsModal(quote, photos || [], customItems || [], customer);
    }

    showQuoteDetailsModal(quote, photos, customItems, customer) {
        const photosHTML = photos.length > 0 ? `
            <div class="modal-section">
                <h3>📷 Photos (${photos.length})</h3>
                <div class="modal-photos-grid">
                    ${photos.map(photo => `
                        <div class="modal-photo-item">
                            <a href="${esc(photo.photo_url)}" target="_blank" rel="noopener"><img src="${esc(photo.photo_url)}" alt="${esc(photo.photo_name)}"></a>
                            <span class="modal-photo-name">${esc(photo.photo_name)}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        ` : '';

        const customItemsHTML = customItems.length > 0 ? `
            <div class="modal-section">
                <h3>➕ Additional Charges</h3>
                <div class="modal-custom-items">
                    ${customItems.map(item => `
                        <div class="modal-custom-item">
                            <span>${esc(item.description)}</span>
                            <span class="item-amount">${fmtR(parseFloat(item.amount))}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        ` : '';

        const customerHTML = customer ? `
            <div class="modal-section">
                <h3>👤 Customer Information</h3>
                <div class="modal-customer-info">
                    <p><strong>Name:</strong> ${esc(customer.name)}</p>
                    ${customer.phone ? `<p><strong>Phone:</strong> ${esc(customer.phone)}</p>` : ''}
                    ${customer.email ? `<p><strong>Email:</strong> ${esc(customer.email)}</p>` : ''}
                    ${customer.address ? `<p><strong>Address:</strong> ${esc(customer.address)}</p>` : ''}
                    ${customer.notes ? `<p><strong>Notes:</strong> ${esc(customer.notes)}</p>` : ''}
                </div>
            </div>
        ` : '';

        const modalHTML = `
            <div class="modal-overlay" id="quote-details-modal">
                <div class="modal-content quote-details-modal-content">
                    <div class="modal-header">
                        <h2 class="modal-title">${esc(quote.quote_name)}</h2>
                        <button class="close-modal-btn" onclick="app.closeQuoteDetailsModal()">&times;</button>
                    </div>
                    
                    <div class="modal-body">
                        <div class="modal-section">
                            <div class="detail-status-row">
                                <span class="status-badge status-${quote.status || 'pending'}">${this.getStatusLabel(quote.status || 'pending')}</span>
                                ${quote.payment_status && quote.payment_status !== 'unpaid' ? `
                                    <span class="payment-badge payment-${quote.payment_status}">${this.getPaymentStatusLabel(quote.payment_status)}</span>
                                ` : ''}
                            </div>
                        </div>

                        ${customerHTML}

                        <div class="modal-section">
                            <h3>📋 Project Details</h3>
                            <div class="modal-details-grid">
                              
                                <div class="detail-item">
                                    <span class="detail-label">Material:</span>
                                    <span class="detail-value">${esc(quote.material_name)}</span>
                                </div>
                                <div class="detail-item">
                                    <span class="detail-label">Material Rate:</span>
                                    <span class="detail-value">R${quote.material_rate}/m²</span>
                                </div>
                                <div class="detail-item">
                                    <span class="detail-label">Project Duration:</span>
                                    <span class="detail-value">${quote.project_days} day(s)</span>
                                </div>
                                ${quote.scheduled_date ? `
                                <div class="detail-item">
                                    <span class="detail-label">📅 Scheduled:</span>
                                    <span class="detail-value">${new Date(quote.scheduled_date).toLocaleDateString('en-ZA')}</span>
                                </div>
                                ` : ''}
                            </div>
                        </div>

                        <div class="modal-section">
                            <h3>💰 Cost Breakdown</h3>
                            <div class="modal-cost-breakdown">
                                <div class="cost-item">
                                    <span>Material Cost:</span>
                                    <span>${fmtR(parseFloat(quote.material_cost))}</span>
                                </div>
                                <div class="cost-item">
                                    <span>Installation Fee:</span>
                                    <span>${fmtR(parseFloat(quote.installation_fee))}</span>
                                </div>
                                <div class="cost-item">
                                    <span>Food Cost:</span>
                                    <span>${fmtR(parseFloat(quote.food_cost))}</span>
                                </div>
                                <div class="cost-item">
                                    <span>Transport Cost:</span>
                                    <span>${fmtR(parseFloat(quote.transport_cost))}</span>
                                </div>
                                ${parseFloat(quote.custom_items_total) !== 0 ? `
                                <div class="cost-item">
                                    <span>Additional Charges:</span>
                                    <span>${fmtR(parseFloat(quote.custom_items_total))}</span>
                                </div>
                                ` : ''}
                                <div class="cost-item cost-total">
                                    <span><strong>Total:</strong></span>
                                    <span><strong>${fmtR(parseFloat(quote.total_cost))}</strong></span>
                                </div>
                            </div>
                        </div>

                        ${customItemsHTML}
                        ${photosHTML}

                        <div class="modal-section">
                            <p class="detail-date"><strong>Created:</strong> ${new Date(quote.created_at).toLocaleString()}</p>
                            ${quote.updated_at ? `<p class="detail-date"><strong>Last Updated:</strong> ${new Date(quote.updated_at).toLocaleString()}</p>` : ''}
                        </div>
                    </div>

                    <div class="modal-actions">
                        <button onclick="app.exportSingleQuote('${quote.id}')" class="modal-save-btn">Export PDF</button>
                        ${quote.status !== 'completed' ? `<button onclick="app.generateInvoice('${quote.id}')" class="modal-save-btn">Generate Invoice</button>` : ''}
                        ${quote.status === 'accepted' ? `<button onclick="app.openPlanJob('${quote.id}')" class="modal-save-btn">Plan Job</button>` : ''}
                        <button onclick="app.closeQuoteDetailsModal()" class="modal-cancel-btn">Close</button>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', modalHTML);
    }

    closeQuoteDetailsModal() {
        const modal = document.getElementById('quote-details-modal');
        if (modal) modal.remove();
    }

    async editQuote(quoteId) {
        const quote = this.savedQuotes.find(q => q.id === quoteId);
        if (!quote) return;

        const r = await this.ask({ title: 'Rename quote', fields: [{ name: 'name', label: 'Quote name', value: quote.quote_name, required: true }], okText: 'Save' });
        if (!r) return;
        const newName = r.name;

        try {
            const { error } = await supabase
                .from('saved_quotes')
                .update({ quote_name: newName.trim() })
                .eq('id', quoteId);

            if (error) {
                this.showError('Failed to update quote: ' + error.message);
                return;
            }

            this.showSuccess('Quote updated successfully!');
            await this.loadSavedQuotes();
        } catch (error) {
            this.showError('Failed to update quote. Please try again.');
        }
    }

    async changeQuoteStatus(quoteId, newStatus) {
        if (newStatus === 'completed') {
            const cq = this.savedQuotes.find(x => x.id === quoteId);
            if (cq && this.balanceOf(cq) > 0.005) {
                this.showError(`Complete means finished and paid. ${fmtR(this.balanceOf(cq))} is still outstanding. Record the final payment on the invoice first.`);
                await this.loadSavedQuotes();
                return;
            }
        }
        if (!newStatus) return;

        const quote = this.savedQuotes.find(q => q.id === quoteId);
        if (!quote) return;

        const statusLabels = {
            'pending': 'Pending',
            'accepted': 'Accepted',
            'rejected': 'Rejected',
            'completed': 'Completed'
        };

        // Special confirmation for marking as completed
        if (newStatus === 'completed') {
            if (!await this.confirmBox('Mark this project as completed? It will be moved to History.')) {
                return;
            }
        }

        try {
            const { error } = await supabase
                .from('saved_quotes')
                .update({ status: newStatus })
                .eq('id', quoteId);

            if (error) {
                this.showError('Failed to update status: ' + error.message);
                return;
            }

            if (newStatus === 'completed') {
                this.showSuccess('Project marked as completed and moved to History!');
            } else {
                this.showSuccess(`Quote status changed to ${statusLabels[newStatus]}!`);
            }
            
            await this.loadSa