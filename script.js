document.addEventListener('DOMContentLoaded', () => {
    // --- UI Elements ---
    const addForm = document.getElementById('add-application-form');
    const applicationsList = document.getElementById('applications-list');
    const noApplicationsMessage = document.getElementById('no-applications');
    const editModal = document.getElementById('edit-modal');
    const editForm = document.getElementById('edit-application-form');
    const cancelEditBtn = document.getElementById('cancel-edit');

    // --- Local Storage Key ---
    const STORAGE_KEY = 'job-applications';

    // --- Data Functions ---

    /**
     * Retrieves all applications from local storage.
     * @returns {Array<object>} An array of application objects.
     */
    function getApplications() {
        const data = localStorage.getItem(STORAGE_KEY);
        return data ? JSON.parse(data) : [];
    }

    /**
     * Saves all applications to local storage.
     * @param {Array<object>} applications - The array of application objects to save.
     */
    function saveApplications(applications) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(applications));
    }

    /**
     * Loads and renders applications from local storage.
     */
    function loadAndRenderApplications() {
        const applications = getApplications();
        // Sort by date, newest first
        applications.sort((a, b) => new Date(b.date) - new Date(a.date));
        renderApplications(applications);
    }

    // --- UI Rendering ---
    
    /**
     * Renders the list of applications to the DOM.
     * @param {Array<object>} applications - The array of application objects.
     */
    function renderApplications(applications) {
        applicationsList.innerHTML = '';
        if (applications.length === 0) {
            noApplicationsMessage.classList.remove('hidden');
        } else {
            noApplicationsMessage.classList.add('hidden');
            applications.forEach(app => {
                const card = document.createElement('div');
                card.className = 'bg-white p-5 rounded-xl shadow-md transition-transform hover:scale-105 flex flex-col';
                card.setAttribute('data-id', app.id);
                
                const statusClass = `status-${app.status.toLowerCase()}`;

                card.innerHTML = `
                    <div class="flex-grow">
                        <div class="flex justify-between items-start">
                            <h3 class="text-lg font-bold text-slate-800">${app.company}</h3>
                            <span class="status-badge ${statusClass}">${app.status}</span>
                        </div>
                        <p class="text-md text-slate-600">${app.title}</p>
                        <p class="text-sm text-slate-400 mt-1">Applied on: ${new Date(app.date).toLocaleDateString()}</p>
                        <div class="mt-4 pt-4 border-t border-slate-200">
                            <p class="text-sm text-slate-600 whitespace-pre-wrap">${app.notes || 'No notes'}</p>
                        </div>
                    </div>
                    <div class="mt-4 pt-4 border-t border-slate-100 flex justify-end space-x-2">
                        <button class="edit-btn text-sm font-medium text-indigo-600 hover:text-indigo-800">Edit</button>
                        <button class="delete-btn text-sm font-medium text-red-600 hover:text-red-800">Delete</button>
                    </div>
                `;
                applicationsList.appendChild(card);
            });
        }
    }

    // --- Event Listeners ---

    // Handle form submission for adding new applications
    addForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const applications = getApplications();
        const newApplication = {
            id: Date.now().toString(), // Simple unique ID
            company: document.getElementById('company-name').value,
            title: document.getElementById('job-title').value,
            date: document.getElementById('application-date').value,
            status: document.getElementById('status').value,
            notes: document.getElementById('notes').value
        };
        applications.push(newApplication);
        saveApplications(applications);
        loadAndRenderApplications();
        addForm.reset();
        document.getElementById('application-date').valueAsDate = new Date(); // Reset date to today
    });

    // Handle clicks on edit and delete buttons using event delegation
    applicationsList.addEventListener('click', (e) => {
        const card = e.target.closest('[data-id]');
        if (!card) return;
        const appId = card.dataset.id;
        
        if (e.target.classList.contains('delete-btn')) {
            // A simple confirmation dialog
            if (confirm('Are you sure you want to delete this application?')) {
                let applications = getApplications();
                applications = applications.filter(app => app.id !== appId);
                saveApplications(applications);
                loadAndRenderApplications();
            }
        }
        
        if (e.target.classList.contains('edit-btn')) {
            const applications = getApplications();
            const appToEdit = applications.find(app => app.id === appId);
            if (appToEdit) {
                document.getElementById('edit-id').value = appToEdit.id;
                document.getElementById('edit-company-name').value = appToEdit.company;
                document.getElementById('edit-job-title').value = appToEdit.title;
                document.getElementById('edit-application-date').value = appToEdit.date;
                document.getElementById('edit-status').value = appToEdit.status;
                document.getElementById('edit-notes').value = appToEdit.notes;
                
                editModal.classList.remove('hidden');
            }
        }
    });

    // Handle form submission for editing applications
    editForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const id = document.getElementById('edit-id').value;
        let applications = getApplications();
        const appIndex = applications.findIndex(app => app.id === id);

        if (appIndex > -1) {
            applications[appIndex] = {
                id: id,
                company: document.getElementById('edit-company-name').value,
                title: document.getElementById('edit-job-title').value,
                date: document.getElementById('edit-application-date').value,
                status: document.getElementById('edit-status').value,
                notes: document.getElementById('edit-notes').value
            };
            saveApplications(applications);
            loadAndRenderApplications();
            editModal.classList.add('hidden');
        }
    });

    // Handle cancel button in edit modal
    cancelEditBtn.addEventListener('click', () => {
        editModal.classList.add('hidden');
    });

    // Close modal if clicking outside of it
    editModal.addEventListener('click', (e) => {
        if (e.target === editModal) {
             editModal.classList.add('hidden');
        }
    });

    // --- Initial Setup ---
    // Set default date for the add form to today
    document.getElementById('application-date').valueAsDate = new Date();
    // Load initial data from local storage
    loadAndRenderApplications();
});
