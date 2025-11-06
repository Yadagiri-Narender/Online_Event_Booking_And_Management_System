document.addEventListener("DOMContentLoaded", () => {
    const token = localStorage.getItem('token');
    const userRole = localStorage.getItem('user_role');

    if (!token || userRole !== 'admin') {
        alert('Admin access required.');
        window.location.href = 'login.html';
        return;
    }

    const API_BASE = 'http://localhost:4000/api';
    const headers = { 'Authorization': `Bearer ${token}` };

    const fetchStats = () => {
        fetch(`${API_BASE}/users`, { headers })
            .then(res => res.json())
            .then(users => {
                document.getElementById('total-users').textContent = users.length;
            });

        fetch(`${API_BASE}/events`, { headers })
            .then(res => res.json())
            .then(events => {
                const activeEvents = events.filter(e => e.status === 'approved');
                document.getElementById('total-events').textContent = activeEvents.length;
            });

        fetch(`${API_BASE}/bookings`, { headers })
            .then(res => res.json())
            .then(bookings => {
                document.getElementById('total-bookings').textContent = bookings.length;
                const revenue = bookings.reduce((total, booking) => total + (booking.price || 0), 0);
                document.getElementById('total-revenue').textContent = `$${revenue.toFixed(2)}`;
            });
    };

    const fetchData = (url, listId, title, formatter) => {
        fetch(url, { headers })
        .then(res => {
            if (res.status === 403 || res.status === 401) throw new Error('Access Denied. Invalid token or insufficient role.');
            return res.json();
        })
        .then(data => {
            const list = document.getElementById(listId);
            list.innerHTML = `<h3 class="section-title">${title}</h3>`;
            
            if (Array.isArray(data) && data.length > 0) {
                const container = document.createElement('div');
                container.className = 'data-container';
                data.forEach(item => {
                    container.innerHTML += formatter(item);
                });
                list.appendChild(container);
            } else {
                 list.innerHTML += '<p class="no-data">No records found in the system.</p>';
            }
        })
        .catch(err => {
             document.getElementById(listId).innerHTML = `<h3 class="section-title">${title}</h3><p class="error-message">Error fetching data: ${err.message}</p>`;
        });
    };

    window.editUser = (userId) => {
        const user = document.querySelector(`#user-${userId} .user-details`);
        if (!user) return;

        const userName = user.querySelector('h4').textContent;
        const userEmail = user.querySelector('.user-email').textContent;
        const userRole = user.querySelector('.user-role').textContent.toLowerCase();

        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3 class="modal-title">Edit User</h3>
                    <button class="modal-close" onclick="this.closest('.modal').remove()">&times;</button>
                </div>
                <div class="form-group">
                    <label for="edit-name">Name</label>
                    <input type="text" id="edit-name" value="${userName}" />
                </div>
                <div class="form-group">
                    <label for="edit-email">Email</label>
                    <input type="email" id="edit-email" value="${userEmail}" />
                </div>
                <div class="form-group">
                    <label for="edit-role">Role</label>
                    <select id="edit-role">
                        <option value="user" ${userRole === 'user' ? 'selected' : ''}>User</option>
                        <option value="admin" ${userRole === 'admin' ? 'selected' : ''}>Admin</option>
                    </select>
                </div>
                <div class="modal-actions">
                    <button class="btn-save" onclick="saveUserChanges(${userId})">Save Changes</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    };

    window.saveUserChanges = (userId) => {
        const name = document.getElementById('edit-name').value;
        const email = document.getElementById('edit-email').value;
        const role = document.getElementById('edit-role').value;

        fetch(`${API_BASE}/users/${userId}`, {
            method: 'PUT',
            headers: {
                ...headers,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, email, role })
        })
        .then(res => {
            if (!res.ok) throw new Error('Failed to update user');
            return res.json();
        })
        .then(() => {
            document.querySelector('.modal').remove();
            fetchData(`${API_BASE}/users`, 'user-list', 'User Management', formatUser);
        })
        .catch(err => alert('Error updating user: ' + err.message));
    };

    const formatUser = (user) => `
        <div class="user-card" id="user-${user.id}">
            <div class="user-info">
                <div class="user-avatar">${user.name.charAt(0).toUpperCase()}</div>
                <div class="user-details">
                    <h4>${user.name}</h4>
                    <p class="user-email">${user.email}</p>
                    <span class="user-role ${user.role}">${user.role.toUpperCase()}</span>
                </div>
            </div>
            <div class="user-actions">
                <button class="btn-edit" onclick="editUser(${user.id})">
                    <span class="icon">✏️</span> Edit
                </button>
                <button class="btn-delete" onclick="deleteItem(${user.id}, 'user')">
                    <span class="icon">🗑️</span> Delete
                </button>
            </div>
        </div>`;
    
    fetchStats();

    const formatEvent = (event) => {
        const priceDisplay = event.price !== undefined ? `$${parseFloat(event.price).toFixed(2)}` : 'N/A';
        const statusClass = event.status === 'approved' ? 'green' : (event.status === 'rejected' ? 'red' : 'orange');
        
        return `
            <p id="manages-event">
                Event Title:<b>${event.title} </b><br>
                ID: <b>${event.id}</b><br>
                Seats:<b> ${event.seats}</b><br>
                Price: <b>${priceDisplay}</b>
                <br>
                Status: <span style="font-weight: bold; color: ${statusClass};">${event.status.toUpperCase()}</span>&nbsp&nbsp
                <button onclick="updateStatus(${event.id}, 'approved')"style="background-color: #35dc6aff; color: white; border: none; padding: 5px 10px; margin-left: 10px; border-radius:5px;">Approve</button>&nbsp&nbsp
                <button onclick="updateStatus(${event.id}, 'rejected')"style="background-color: #246bc1ff; color: white; border: none; padding: 5px 10px; margin-left: 10px; border-radius:5px;">Reject</button>&nbsp&nbsp
                
                <button onclick="deleteItem(${event.id}, 'event')" style="background-color: #dc3545; color: white; border: none; padding: 5px 10px; margin-left: 10px; border-radius:5px;">Delete Event</button>
                <button onclick="editEvent(${event.id})" style="background-color: #ffc107; color: black; border: none; padding: 5px 10px; margin-left: 10px; border-radius:5px;">Edit Details</button>

            </p>
        `;
    };
    
    const formatBooking = (booking) => 
        `<p id="manages-booking">Booking ID: ${booking.id}, Ticket: ${booking.ticket_id}, Event ID: ${booking.event_id}, Qty: ${booking.booked_quantity}
        <button onclick="deleteItem(${booking.id}, 'booking')" style="background-color: #dc3545; color: white; border: none; padding: 5px 10px; margin-left: 10px;border-radius:5px;">Delete Booking</button>
        </p>`;

    fetchData('http://localhost:4000/api/admin/users', 'users-list', 'Manage Users', formatUser);
    fetchData('http://localhost:4000/api/admin/events', 'events-list', 'Manage Events (Pending/Rejected)', formatEvent);
    fetchData('http://localhost:4000/api/admin/bookings', 'bookings-list', 'View All Bookings', formatBooking);


    window.deleteItem = (id, type) => {
        const typeDisplay = type.charAt(0).toUpperCase() + type.slice(1);
        const confirmMsg = `Are you sure you want to permanently delete this ${type} (ID: ${id})?`;
        if (!confirm(confirmMsg)) return;

        const endpointPath = type === 'booking' ? 'bookings' : `${type}s`; 

        fetch(`http://localhost:4000/api/admin/${endpointPath}/${id}`, { 
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        })
        .then(async res => {
            if (!res.ok) {
                const text = await res.text();
                try {
                    const jsonError = JSON.parse(text);
                    throw new Error(jsonError.error || jsonError.message || `Server Error: ${res.status}`);
                } catch {
                    throw new Error(`Server returned HTML response. Check URL and authorization.`);
                }
            }
            return res.json(); 
        })
        .then(data => {
            if (data.error) {
                alert(`${typeDisplay} Deletion failed: ${data.error}`);
            } else {
                alert(`${typeDisplay} deleted successfully. ${data.message || ''}`);
                location.reload(); 
            }
        })
        .catch(err => alert(`Network error during ${type} deletion: ${err.message}`));
    };
    
    window.updateStatus = (id, status) => {
        if (!confirm(`Are you sure you want to change event ${id} status to ${status}?`)) return;

        fetch(`http://localhost:4000/api/admin/events/${id}/status`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({ status })
        })
        .then(res => res.json())
        .then(data => {
            if (data.error) {
                alert('Error updating status: ' + data.error);
            } else {
                location.reload(); 
            }
        })
        .catch(err => alert('Network error or server unreachable.'));
    };

    window.editEvent = (id) => {
        alert(`Admin: Preparing to edit all details for Event ID ${id}.\n(This would call the PUT /api/admin/events/${id} endpoint.)`);
    };
});