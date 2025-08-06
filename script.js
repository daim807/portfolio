// Global Variables
let currentStep = 1;
let lostItems = [];
let foundItems = [];
let currentPage = 1;
const itemsPerPage = 9;

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    // Hide loading screen
    setTimeout(() => {
        const loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen) {
            loadingScreen.classList.add('hidden');
        }
    }, 1500);

    // Initialize theme
    initializeTheme();
    
    // Initialize navigation
    initializeNavigation();
    
    // Initialize page-specific functionality
    const currentPage = getCurrentPage();
    switch(currentPage) {
        case 'index':
            initializeHomePage();
            break;
        case 'submit-lost':
            initializeSubmitForm();
            break;
        case 'found-items':
            initializeFoundItemsPage();
            break;
        case 'contact':
            initializeContactPage();
            break;
    }

    // Load sample data
    loadSampleData();
}

function getCurrentPage() {
    const path = window.location.pathname;
    if (path.includes('submit-lost')) return 'submit-lost';
    if (path.includes('found-items')) return 'found-items';
    if (path.includes('contact')) return 'contact';
    return 'index';
}

// Theme Management
function initializeTheme() {
    const themeToggle = document.getElementById('theme-toggle');
    const savedTheme = localStorage.getItem('theme') || 'light';
    
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
    
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
}

function updateThemeIcon(theme) {
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
        const icon = themeToggle.querySelector('i');
        icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    }
}

// Navigation Management
function initializeNavigation() {
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('nav-menu');
    
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            hamburger.classList.toggle('active');
        });
        
        // Close menu when clicking on links
        navMenu.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('active');
                hamburger.classList.remove('active');
            });
        });
    }
}

// Home Page Functionality
function initializeHomePage() {
    // Animate statistics
    animateStats();
    
    // Load recent items preview
    loadRecentItemsPreview();
}

function animateStats() {
    const statNumbers = document.querySelectorAll('.stat-number');
    
    statNumbers.forEach(stat => {
        const target = parseInt(stat.getAttribute('data-target'));
        const increment = target / 100;
        let current = 0;
        
        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                current = target;
                clearInterval(timer);
            }
            stat.textContent = Math.floor(current);
        }, 20);
    });
}

function loadRecentItemsPreview() {
    const previewContainer = document.getElementById('recent-items-preview');
    if (!previewContainer) return;
    
    const recentItems = foundItems.slice(0, 3);
    previewContainer.innerHTML = recentItems.map(item => createItemCard(item)).join('');
}

// Submit Form Functionality
function initializeSubmitForm() {
    const form = document.getElementById('lost-item-form');
    if (!form) return;
    
    // Initialize form steps
    initializeFormSteps();
    
    // Initialize file upload
    initializeFileUpload();
    
    // Form submission
    form.addEventListener('submit', handleFormSubmission);
    
    // Set max date to today
    const dateInput = document.getElementById('date-lost');
    if (dateInput) {
        dateInput.max = new Date().toISOString().split('T')[0];
    }
}

function initializeFormSteps() {
    const nextButtons = document.querySelectorAll('.next-step');
    const prevButtons = document.querySelectorAll('.prev-step');
    
    nextButtons.forEach(button => {
        button.addEventListener('click', () => {
            if (validateCurrentStep()) {
                nextStep();
            }
        });
    });
    
    prevButtons.forEach(button => {
        button.addEventListener('click', prevStep);
    });
}

function validateCurrentStep() {
    const currentStepElement = document.querySelector(`.form-step[data-step="${currentStep}"]`);
    const requiredFields = currentStepElement.querySelectorAll('[required]');
    
    let isValid = true;
    requiredFields.forEach(field => {
        if (!field.value.trim()) {
            field.style.borderColor = '#ef4444';
            isValid = false;
        } else {
            field.style.borderColor = '';
        }
    });
    
    if (!isValid) {
        showNotification('Please fill in all required fields', 'error');
    }
    
    return isValid;
}

function nextStep() {
    if (currentStep < 3) {
        document.querySelector(`.form-step[data-step="${currentStep}"]`).classList.remove('active');
        document.querySelector(`.progress-step[data-step="${currentStep}"]`).classList.remove('active');
        
        currentStep++;
        
        document.querySelector(`.form-step[data-step="${currentStep}"]`).classList.add('active');
        document.querySelector(`.progress-step[data-step="${currentStep}"]`).classList.add('active');
    }
}

function prevStep() {
    if (currentStep > 1) {
        document.querySelector(`.form-step[data-step="${currentStep}"]`).classList.remove('active');
        document.querySelector(`.progress-step[data-step="${currentStep}"]`).classList.remove('active');
        
        currentStep--;
        
        document.querySelector(`.form-step[data-step="${currentStep}"]`).classList.add('active');
        document.querySelector(`.progress-step[data-step="${currentStep}"]`).classList.add('active');
    }
}

function initializeFileUpload() {
    const fileInput = document.getElementById('item-image');
    const uploadArea = document.getElementById('file-upload-area');
    const preview = document.getElementById('file-preview');
    
    if (!fileInput || !uploadArea) return;
    
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = 'var(--primary-color)';
        uploadArea.style.background = 'rgba(59, 130, 246, 0.05)';
    });
    
    uploadArea.addEventListener('dragleave', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = '';
        uploadArea.style.background = '';
    });
    
    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = '';
        uploadArea.style.background = '';
        
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            fileInput.files = files;
            handleFilePreview(files[0]);
        }
    });
    
    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handleFilePreview(e.target.files[0]);
        }
    });
}

function handleFilePreview(file) {
    const preview = document.getElementById('file-preview');
    if (!preview) return;
    
    if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => {
            preview.innerHTML = `<img src="${e.target.result}" alt="Preview" style="max-width: 200px; max-height: 200px; border-radius: 8px;">`;
        };
        reader.readAsDataURL(file);
    }
}

function handleFormSubmission(e) {
    e.preventDefault();
    
    if (!validateCurrentStep()) return;
    
    const formData = new FormData(e.target);
    const itemData = {
        id: generateId(),
        itemName: formData.get('itemName'),
        category: formData.get('category'),
        description: formData.get('description'),
        city: formData.get('city'),
        area: formData.get('area'),
        specificLocation: formData.get('specificLocation'),
        dateLost: formData.get('dateLost'),
        timeLost: formData.get('timeLost'),
        contactName: formData.get('contactName'),
        contactPhone: formData.get('contactPhone'),
        contactEmail: formData.get('contactEmail'),
        reward: formData.get('reward'),
        image: formData.get('itemImage'),
        dateReported: new Date().toISOString().split('T')[0],
        status: 'active'
    };
    
    // Save to localStorage
    lostItems.push(itemData);
    localStorage.setItem('lostItems', JSON.stringify(lostItems));
    
    // Show success modal
    showSuccessModal(itemData.id);
}

function showSuccessModal(referenceId) {
    const modal = document.getElementById('success-modal');
    const refIdElement = document.getElementById('reference-id');
    
    if (modal && refIdElement) {
        refIdElement.textContent = referenceId;
        modal.classList.add('show');
    }
}

function closeModal() {
    const modal = document.getElementById('success-modal');
    if (modal) {
        modal.classList.remove('show');
        // Reset form
        document.getElementById('lost-item-form').reset();
        currentStep = 1;
        document.querySelectorAll('.form-step').forEach(step => step.classList.remove('active'));
        document.querySelectorAll('.progress-step').forEach(step => step.classList.remove('active'));
        document.querySelector('.form-step[data-step="1"]').classList.add('active');
        document.querySelector('.progress-step[data-step="1"]').classList.add('active');
        document.getElementById('file-preview').innerHTML = '';
    }
}

// Found Items Page Functionality
function initializeFoundItemsPage() {
    // Initialize search and filters
    initializeSearch();
    
    // Initialize view toggle
    initializeViewToggle();
    
    // Load and display items
    loadFoundItems();
}

function initializeSearch() {
    const searchInput = document.getElementById('search-input');
    const categoryFilter = document.getElementById('category-filter');
    const locationFilter = document.getElementById('location-filter');
    const clearFilters = document.getElementById('clear-filters');
    
    if (searchInput) {
        searchInput.addEventListener('input', debounce(filterItems, 300));
    }
    
    if (categoryFilter) {
        categoryFilter.addEventListener('change', filterItems);
    }
    
    if (locationFilter) {
        locationFilter.addEventListener('change', filterItems);
    }
    
    if (clearFilters) {
        clearFilters.addEventListener('click', clearAllFilters);
    }
}

function initializeViewToggle() {
    const viewButtons = document.querySelectorAll('.view-btn');
    const itemsGrid = document.getElementById('items-grid');
    
    viewButtons.forEach(button => {
        button.addEventListener('click', () => {
            viewButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            
            const view = button.getAttribute('data-view');
            if (itemsGrid) {
                itemsGrid.className = view === 'list' ? 'items-grid list-view' : 'items-grid';
            }
        });
    });
}

function loadFoundItems() {
    displayItems(foundItems);
    updateItemsCount(foundItems.length);
}

function filterItems() {
    const searchTerm = document.getElementById('search-input')?.value.toLowerCase() || '';
    const categoryFilter = document.getElementById('category-filter')?.value || '';
    const locationFilter = document.getElementById('location-filter')?.value || '';
    
    const filteredItems = foundItems.filter(item => {
        const matchesSearch = item.itemName.toLowerCase().includes(searchTerm) ||
                            item.description.toLowerCase().includes(searchTerm);
        const matchesCategory = !categoryFilter || item.category === categoryFilter;
        const matchesLocation = !locationFilter || item.city === locationFilter;
        
        return matchesSearch && matchesCategory && matchesLocation;
    });
    
    displayItems(filteredItems);
    updateItemsCount(filteredItems.length);
}

function clearAllFilters() {
    document.getElementById('search-input').value = '';
    document.getElementById('category-filter').value = '';
    document.getElementById('location-filter').value = '';
    loadFoundItems();
}

function displayItems(items) {
    const itemsGrid = document.getElementById('items-grid');
    const noResults = document.getElementById('no-results');
    
    if (!itemsGrid) return;
    
    if (items.length === 0) {
        itemsGrid.style.display = 'none';
        if (noResults) noResults.style.display = 'block';
        return;
    }
    
    itemsGrid.style.display = 'grid';
    if (noResults) noResults.style.display = 'none';
    
    const itemsToShow = items.slice(0, currentPage * itemsPerPage);
    itemsGrid.innerHTML = itemsToShow.map(item => createItemCard(item)).join('');
    
    // Add click listeners to item cards
    itemsGrid.querySelectorAll('.item-card').forEach((card, index) => {
        card.addEventListener('click', () => showItemModal(itemsToShow[index]));
    });
}

function createItemCard(item) {
    const imageUrl = item.image || '/placeholder.svg?height=200&width=300';
    const categoryClass = getCategoryClass(item.category);
    
    return `
        <div class="item-card" data-id="${item.id}">
            <div class="item-image">
                <img src="${imageUrl}" alt="${item.itemName}" loading="lazy">
            </div>
            <div class="item-content">
                <h3 class="item-title">${item.itemName}</h3>
                <span class="item-category ${categoryClass}">${formatCategory(item.category)}</span>
                <div class="item-location">
                    <i class="fas fa-map-marker-alt"></i>
                    ${item.area}, ${formatCity(item.city)}
                </div>
                <p class="item-description">${item.description}</p>
                <div class="item-meta">
                    <span class="item-date">
                        <i class="fas fa-calendar"></i>
                        ${formatDate(item.dateFound)}
                    </span>
                    <span class="item-contact">
                        <i class="fas fa-user"></i>
                        ${item.contactName}
                    </span>
                </div>
            </div>
        </div>
    `;
}

function showItemModal(item) {
    const modal = document.getElementById('item-modal');
    if (!modal) return;
    
    // Populate modal content
    document.getElementById('modal-title').textContent = item.itemName;
    document.getElementById('modal-image').src = item.image || '/placeholder.svg?height=400&width=400';
    document.getElementById('modal-category').textContent = formatCategory(item.category);
    document.getElementById('modal-location').textContent = `${item.area}, ${formatCity(item.city)}`;
    document.getElementById('modal-date').textContent = formatDate(item.dateFound);
    document.getElementById('modal-description').textContent = item.description;
    document.getElementById('modal-contact-name').textContent = item.contactName;
    document.getElementById('modal-contact-phone').textContent = item.contactPhone;
    document.getElementById('modal-contact-email').textContent = item.contactEmail || 'Not provided';
    
    modal.classList.add('show');
}

function closeItemModal() {
    const modal = document.getElementById('item-modal');
    if (modal) {
        modal.classList.remove('show');
    }
}

function contactOwner() {
    const phone = document.getElementById('modal-contact-phone').textContent;
    if (phone && phone !== 'Not provided') {
        window.open(`tel:${phone}`, '_self');
    } else {
        showNotification('Phone number not available', 'error');
    }
}

function updateItemsCount(count) {
    const itemsCount = document.getElementById('items-count');
    if (itemsCount) {
        itemsCount.textContent = count;
    }
}

// Contact Page Functionality
function initializeContactPage() {
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', handleContactSubmission);
    }
    
    // Initialize FAQ accordion
    initializeFAQ();
}

function handleContactSubmission(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const contactData = {
        firstName: formData.get('firstName'),
        lastName: formData.get('lastName'),
        email: formData.get('email'),
        phone: formData.get('phone'),
        subject: formData.get('subject'),
        message: formData.get('message'),
        newsletter: formData.get('newsletter'),
        timestamp: new Date().toISOString()
    };
    
    // Save to localStorage (simulate sending)
    const contacts = JSON.parse(localStorage.getItem('contacts') || '[]');
    contacts.push(contactData);
    localStorage.setItem('contacts', JSON.stringify(contacts));
    
    showNotification('Message sent successfully! We\'ll get back to you soon.', 'success');
    e.target.reset();
}

function initializeFAQ() {
    const faqItems = document.querySelectorAll('.faq-item');
    
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        question.addEventListener('click', () => {
            const isActive = item.classList.contains('active');
            
            // Close all other FAQ items
            faqItems.forEach(otherItem => {
                otherItem.classList.remove('active');
            });
            
            // Toggle current item
            if (!isActive) {
                item.classList.add('active');
            }
        });
    });
}

// Utility Functions
function generateId() {
    return 'UNI-' + Date.now().toString(36) + Math.random().toString(36).substr(2, 5).toUpperCase();
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function formatCity(city) {
    return city.charAt(0).toUpperCase() + city.slice(1);
}

function formatCategory(category) {
    return category.split('-').map(word => 
        word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
}

function getCategoryClass(category) {
    const classes = {
        'electronics': 'category-electronics',
        'documents': 'category-documents',
        'jewelry': 'category-jewelry',
        'clothing': 'category-clothing',
        'bags': 'category-bags',
        'keys': 'category-keys',
        'vehicles': 'category-vehicles',
        'other': 'category-other'
    };
    return classes[category] || 'category-other';
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        </div>
        <button class="notification-close" onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    // Add styles if not already added
    if (!document.querySelector('#notification-styles')) {
        const styles = document.createElement('style');
        styles.id = 'notification-styles';
        styles.textContent = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                background: var(--background-primary);
                border: 1px solid var(--border-color);
                border-radius: 8px;
                padding: 1rem;
                box-shadow: var(--shadow-heavy);
                z-index: 3000;
                display: flex;
                align-items: center;
                gap: 1rem;
                max-width: 400px;
                animation: slideInRight 0.3s ease;
            }
            .notification-success { border-left: 4px solid var(--secondary-color); }
            .notification-error { border-left: 4px solid #ef4444; }
            .notification-info { border-left: 4px solid var(--primary-color); }
            .notification-content {
                display: flex;
                align-items: center;
                gap: 0.5rem;
                flex: 1;
            }
            .notification-close {
                background: none;
                border: none;
                color: var(--text-secondary);
                cursor: pointer;
                padding: 0.25rem;
            }
            @keyframes slideInRight {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        `;
        document.head.appendChild(styles);
    }
    
    document.body.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}

// Sample Data
function loadSampleData() {
    // Load from localStorage or use default data
    lostItems = JSON.parse(localStorage.getItem('lostItems') || '[]');
    foundItems = JSON.parse(localStorage.getItem('foundItems') || '[]');
    
    // If no data exists, load sample data
    if (foundItems.length === 0) {
        foundItems = [
            {
                id: 'UNI-SAMPLE-001',
                itemName: 'iPhone 13 Pro',
                category: 'electronics',
                description: 'Black iPhone 13 Pro with cracked screen protector. Found in a blue case with some stickers.',
                city: 'islamabad',
                area: 'F-8',
                specificLocation: 'Centaurus Mall Food Court',
                dateFound: '2024-01-15',
                contactName: 'Ahmad Hassan',
                contactPhone: '+92 300 1234567',
                contactEmail: 'ahmad@email.com',
                image: '/placeholder.svg?height=200&width=300',
                status: 'active'
            },
            {
                id: 'UNI-SAMPLE-002',
                itemName: 'Brown Leather Wallet',
                category: 'other',
                description: 'Brown leather wallet with multiple cards and some cash. Has initials "M.K." embossed.',
                city: 'rawalpindi',
                area: 'Saddar',
                specificLocation: 'Committee Chowk',
                dateFound: '2024-01-14',
                contactName: 'Fatima Ali',
                contactPhone: '+92 301 9876543',
                contactEmail: 'fatima@email.com',
                image: '/placeholder.svg?height=200&width=300',
                status: 'active'
            },
            {
                id: 'UNI-SAMPLE-003',
                itemName: 'Car Keys with Remote',
                category: 'keys',
                description: 'Honda car keys with black remote and a small teddy bear keychain.',
                city: 'islamabad',
                area: 'Blue Area',
                specificLocation: 'Jinnah Super Market',
                dateFound: '2024-01-13',
                contactName: 'Ali Raza',
                contactPhone: '+92 302 5555555',
                contactEmail: 'ali@email.com',
                image: '/placeholder.svg?height=200&width=300',
                status: 'active'
            },
            {
                id: 'UNI-SAMPLE-004',
                itemName: 'Gold Bracelet',
                category: 'jewelry',
                description: 'Delicate gold bracelet with small heart charm. Looks like it has sentimental value.',
                city: 'islamabad',
                area: 'F-7',
                specificLocation: 'Kohsar Market',
                dateFound: '2024-01-12',
                contactName: 'Sarah Khan',
                contactPhone: '+92 303 7777777',
                contactEmail: 'sarah@email.com',
                image: '/placeholder.svg?height=200&width=300',
                status: 'active'
            },
            {
                id: 'UNI-SAMPLE-005',
                itemName: 'Black Backpack',
                category: 'bags',
                description: 'Black Jansport backpack with laptop compartment. Contains some books and notebooks.',
                city: 'rawalpindi',
                area: 'Committee Chowk',
                specificLocation: 'Metro Bus Station',
                dateFound: '2024-01-11',
                contactName: 'Hassan Ahmed',
                contactPhone: '+92 304 8888888',
                contactEmail: 'hassan@email.com',
                image: '/placeholder.svg?height=200&width=300',
                status: 'active'
            },
            {
                id: 'UNI-SAMPLE-006',
                itemName: 'Reading Glasses',
                category: 'other',
                description: 'Black-rimmed reading glasses in a brown leather case. Prescription appears to be for reading.',
                city: 'islamabad',
                area: 'G-9',
                specificLocation: 'Karachi Company',
                dateFound: '2024-01-10',
                contactName: 'Zara Malik',
                contactPhone: '+92 305 9999999',
                contactEmail: 'zara@email.com',
                image: '/placeholder.svg?height=200&width=300',
                status: 'active'
            }
        ];
        
        localStorage.setItem('foundItems', JSON.stringify(foundItems));
    }
}

// Close modals when clicking outside
document.addEventListener('click', function(e) {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        if (e.target === modal) {
            modal.classList.remove('show');
        }
    });
});

// Handle escape key for modals
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        const activeModal = document.querySelector('.modal.show');
        if (activeModal) {
            activeModal.classList.remove('show');
        }
    }
});
