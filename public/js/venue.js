// public/js/venue.js (Final Corrected Version)

// Helper function to ensure the image URL is always correct for the browser
const getSafeImageUrl = (path) => {
    if (!path || path.trim() === '') return 'images/default.png';
    // Ensure the path always starts correctly (e.g., 'images/filename.jpg')
    if (path.startsWith('images/')) return path;
    return `images/${path}`;
};


document.addEventListener("DOMContentLoaded", function () {
    let events = [];
    const token = localStorage.getItem('token');
    const userRole = localStorage.getItem('user_role');
    const headers = {};
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const url = 'http://localhost:4000/api/events?t=' + Date.now();

    fetch(url, { headers })
        .then(res => res.json())
        .then(data => {
            events = data;
            populateEvents(events);
        })
        .catch(err => console.error('Error fetching events:', err));

    function populateEvents(eventList) {
        const list = document.getElementById('events-list'); 
        if (!list) return;

        list.innerHTML = '';
        if (eventList.length === 0) {
            list.innerHTML = '<p>No events match the current filter.</p>';
            return;
        }
        
        eventList.forEach(event => {
            const card = document.createElement('div');
            card.className = 'event-card';
            
            const priceDisplay = event.price !== undefined ? `$${parseFloat(event.price).toFixed(2)}` : 'FREE';
            
            // 🚨 FIX APPLIED: Use the helper function here
            const imageSource = getSafeImageUrl(event.image_url);

            let adminControls = '';
            if (userRole === 'admin') {
                const statusColor = event.status === 'approved' ? 'green' : (event.status === 'rejected' ? 'red' : 'orange');
                adminControls = `
                    <div style="margin-top: 10px; padding: 10px; border-top: 1px solid #e0e0e0; font-size: 0.9em; text-align: center;">
                        <p>Status: <span style="font-weight: bold; color: ${statusColor};">${event.status.toUpperCase()}</span></p><br>
                        <button onclick="adminEditEvent(${event.id})" 
                                style="background-color: #ffc107; color: black; border: none; padding: 5px 10px; margin-right: 5px; border-radius:8px;">
                            Admin Edit
                        </button>
                        <button onclick="adminDeleteEvent(${event.id}, '${event.title.replace(/'/g, "\\'")}')" 
                                style="background-color: #dc3545; color: white; border: none; padding: 5px 10px; border-radius:8px;">
                            Admin Delete
                        </button>
                    </div>
                `;
            }

            card.innerHTML = `
                <img src="${imageSource}" alt="${event.title} poster">
                <div class="events-detail">
                    <h2>${event.title}</h2>
                    <h3>${event.description}</h3>
                    <p>Date: ${event.date} <br> Seats: ${event.seats} <br> Price: ${priceDisplay}</p>
                    ${adminControls} 
                </div>
                <a href="booking.html?id=${event.id}">Book Now</a>
            `;
            list.appendChild(card);
        });
    }
    
    // --- ADMIN FUNCTIONS (Global Scope) ---

    window.adminEditEvent = (id) => {
        const token = localStorage.getItem('token');
        const newTitle = prompt("Enter new Event Title:");
        if (!newTitle) return; 

        const newPriceInput = prompt(`Enter new Ticket Price (e.g., 49.99 for Event ID ${id}):`);
        const newPrice = parseFloat(newPriceInput);

        if (newPriceInput === null || newPriceInput.trim() === '') return; 
        if (isNaN(newPrice) || newPrice < 0) {
            alert("Invalid price entered. Update cancelled.");
            return;
        }

        if (!confirm(`Confirm update for Event ID ${id}:\nTitle: "${newTitle}"\nPrice: $${newPrice.toFixed(2)}`)) {
            return; 
        }

        fetch(`http://localhost:4000/api/admin/events/${id}`, {
            method: 'PUT',
            headers: { 
                'Content-Type': 'application/json', 
                'Authorization': `Bearer ${token}` 
            },
            body: JSON.stringify({ title: newTitle, price: newPrice, status: 'approved' })
        })
        .then(res => res.json())
        .then(data => {
            if (data.error) {
                alert('Update failed: ' + data.error);
            } else {
                alert('Event updated successfully: ' + data.message);
                location.reload(); 
            }
        })
        .catch(err => alert('Network error during update: ' + err.message));
    };

    window.adminDeleteEvent = (id, title) => {
        const token = localStorage.getItem('token');
        if (!confirm(`ADMIN WARNING: Delete event "${title}" (ID: ${id}) permanently? This action affects all data.`)) return;

        fetch(`http://localhost:4000/api/admin/events/${id}`, { 
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        })
        .then(res => res.json())
        .then(data => {
            if (data.error) {
                alert('Deletion failed: ' + data.error);
            } else {
                alert(`Event "${title}" deleted successfully. Refreshing list.`);
                location.reload(); 
            }
        })
        .catch(err => alert('Network error during deletion: ' + err.message));
    };


    // --- Search and Filtering Logic ---
    const searchInput = document.getElementById('inp');
    const filterButtons = document.querySelectorAll('.event-filter button');

    function filterEvents() {
        const searchTerm = searchInput.value.toLowerCase();
        const activeFilter = document.querySelector('.event-filter button.active')?.getAttribute('data-category');
        let filtered = events;
        
        // Get current date for date-based filters
        const now = new Date();
        const today = now.toISOString().split('T')[0];
        const tomorrow = new Date(now);
        tomorrow.setDate(now.getDate() + 1);
        const tomorrowStr = tomorrow.toISOString().split('T')[0];
        
        // Calculate weekend dates
        const currentDay = now.getDay(); // 0 is Sunday, 6 is Saturday
        const daysUntilWeekend = currentDay === 6 ? 0 : 6 - currentDay; // Days until Saturday
        const weekendStart = new Date(now);
        weekendStart.setDate(now.getDate() + daysUntilWeekend);
        const weekendEnd = new Date(weekendStart);
        weekendEnd.setDate(weekendStart.getDate() + 1); // Include Sunday
        
        const weekendStartStr = weekendStart.toISOString().split('T')[0];
        const weekendEndStr = weekendEnd.toISOString().split('T')[0];

        // Apply search filter
        if (searchTerm) {
            filtered = filtered.filter(event => 
                (event.title && event.title.toLowerCase().includes(searchTerm)) ||
                (event.description && event.description.toLowerCase().includes(searchTerm)) ||
                (event.location && event.location.toLowerCase().includes(searchTerm)) ||
                (event.date && event.date.toLowerCase().includes(searchTerm))
            );
        }

        // Apply category filter
        if (activeFilter && activeFilter !== 'all') {
            switch(activeFilter) {
                case 'today':
                    filtered = filtered.filter(e => e.date === today);
                    break;
                case 'tomorrow':
                    filtered = filtered.filter(e => e.date === tomorrowStr);
                    break;
                case 'weekend':
                    filtered = filtered.filter(e => 
                        e.date >= weekendStartStr && e.date <= weekendEndStr
                    );
                    break;
                case 'free':
                    filtered = filtered.filter(e => e.price <= 0 || e.price === null);
                    break;
                case 'low':
                    filtered.sort((a, b) => (a.price || 0) - (b.price || 0));
                    break;
                case 'high':
                    filtered.sort((a, b) => (b.price || 0) - (a.price || 0));
                    break;
                case 'concerts':
                case 'sports':
                case 'workshops':
                case 'conferences':
                case 'performances':
                case 'exhibitions':
                    const category = activeFilter.toLowerCase();
                    filtered = filtered.filter(e => 
                        (e.title && e.title.toLowerCase().includes(category)) || 
                        (e.description && e.description.toLowerCase().includes(category)) ||
                        (e.category && e.category.toLowerCase() === category)
                    );
                    break;
            }
        }

        populateEvents(filtered);
    }

    // Add search input event listener
    searchInput.addEventListener('input', filterEvents);

    // Add filter button event listeners
    filterButtons.forEach(button => {
        button.addEventListener("click", function () {
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            filterEvents();
        });
    });
});