// public/js/home.js (Final Corrected Version)

let slideIndex = 0; 

// Helper function to ensure the image URL is always correct for the browser
const getSafeImageUrl = (path) => {
    if (!path || path.trim() === '') return 'images/${path}';
    // Ensure the path always starts correctly (e.g., 'images/filename.jpg')
    if (path.startsWith('images/')) return path;
    return `images/${path}`;
};


document.addEventListener("DOMContentLoaded", () => {
    const token = localStorage.getItem('token');
    const userRole = localStorage.getItem('user_role');
    const headers = {};
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    
    const url = 'http://localhost:4000/api/events?t=' + Date.now(); 
    let allEvents = []; // Store all events for filtering

    function filterEvents(events, searchTerm) {
        if (!searchTerm) return events;
        searchTerm = searchTerm.toLowerCase();
        return events.filter(event => 
            (event.title && event.title.toLowerCase().includes(searchTerm)) ||
            (event.description && event.description.toLowerCase().includes(searchTerm)) ||
            (event.location && event.location.toLowerCase().includes(searchTerm)) ||
            (event.date && event.date.includes(searchTerm))
        );
    }

    // Initialize search functionality
    const searchInput = document.getElementById('inp');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const searchTerm = e.target.value;
            const filteredEvents = filterEvents(allEvents, searchTerm);
            updateEventsList(filteredEvents);
        });
    }

    fetch(url, { headers })
        .then(res => res.json())
        .then(events => {
            allEvents = events; // Store all events
            const list = document.getElementById('events-list');
            if (!list) return;

            list.innerHTML = ''; 
            if (events.length === 0) {
                list.innerHTML = '<h2>No upcoming events available. Check back soon!</h2>';
                return;
            }

            function updateEventsList(eventsToShow) {
                const list = document.getElementById('events-list');
                if (!list) return;

                list.innerHTML = '';
                if (eventsToShow.length === 0) {
                    list.innerHTML = '<div style="text-align: center; padding: 20px;"><p style="color: var(--text-secondary); font-size: 1.1em;">No events match your search criteria.</p></div>';
                    return;
                }

                eventsToShow.forEach(event => {
                    const card = document.createElement('div');
                    card.className = 'event-card';
                    
                    const locationDisplay = event.location || 'TBA';
                    const priceDisplay = event.price !== undefined ? `$${parseFloat(event.price).toFixed(2)}` : 'FREE';
                    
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
                        <div>
                            <h3>${event.title}</h3>
                            <p><strong>Date:</strong> ${event.date}</p>
                            <p><strong>Location:</strong> ${locationDisplay}</p>
                            <p><strong>Price:</strong> ${priceDisplay}</p>
                            <p>Seats Remaining: ${event.seats}</p>
                            ${adminControls}
                        </div>
                        <a href="booking.html?id=${event.id}">Book Now</a>
                    `;
                    list.appendChild(card);
                });
            }

            updateEventsList(events);
        })
        .catch(err => console.error('Error fetching events:', err));
        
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

    // --- SLIDESHOW LOGIC (Unchanged) ---
    if (typeof showSlides === 'function') {
        showSlides();
    }
});

function showSlides() {
    let slides = document.getElementsByClassName("mySlides");
    slideIndex = slideIndex || 0; 
    
    for (let i = 0; i < slides.length; i++) {
        slides[i].style.display = "none";  
    }
    
    slideIndex++;
    if (slideIndex > slides.length) {slideIndex = 1}    
    
    if (slides[slideIndex-1]) {
        slides[slideIndex-1].style.display = "block";  
    }
    
    setTimeout(showSlides, 4000); 
}