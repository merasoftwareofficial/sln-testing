// frontend/assets/js/gallery.js
const galleryContainer = document.getElementById('gallery-container');
let currentEvent = 'all';
let currentPage = 1;
const eventsPerPage = 10;

async function fetchEvents(page = 1, event = 'all') {
    try {
        let url = `http://localhost:5000/api/events?page=${page}`;
        if (event !== 'all') {
            url += `&event=${event}`;
        }
        
        const response = await fetch(url);
        const events = await response.json();
        return events;
    } catch (error) {
        console.error('Error fetching events:', error);
        return [];
    }
}

function createMonthSection(month, year) {
    const section = document.createElement('div');
    section.className = 'month-section';
    section.innerHTML = `
        <h2 class="month-title">${month} ${year}</h2>
        <div class="photo-grid"></div>
    `;
    return section;
}

function createPhotoFrame(image, event) {
    const frame = document.createElement('div');
    frame.className = 'photo-frame';
    frame.innerHTML = `
        <img src="${image.url}" alt="${event.title}">
        <div class="photo-info">
            <span class="event-title">${event.title}</span>
            <span class="event-date">${new Date(event.date).toLocaleDateString()}</span>
        </div>
    `;
    
    frame.onclick = () => openModal(image.url, event.images.map(img => img.url));
    return frame;
}

function renderEvents(events) {
    const groupedEvents = {};
    
    events.forEach(event => {
        const date = new Date(event.date);
        const month = date.toLocaleString('default', { month: 'long' });
        const year = date.getFullYear();
        const key = `${month}-${year}`;
        
        if (!groupedEvents[key]) {
            groupedEvents[key] = {
                month,
                year,
                events: []
            };
        }
        
        groupedEvents[key].events.push(event);
    });
    
    Object.values(groupedEvents).forEach(({ month, year, events }) => {
        const monthSection = createMonthSection(month, year);
        const photoGrid = monthSection.querySelector('.photo-grid');
        
        events.forEach(event => {
            event.images.forEach(image => {
                const frame = createPhotoFrame(image, event);
                photoGrid.appendChild(frame);
            });
        });
        
        if (photoGrid.children.length > 0) {
            galleryContainer.appendChild(monthSection);
        }
    });
}

// Infinite scroll
const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            loadMoreEvents();
        }
    });
});

observer.observe(document.getElementById('infinite-scroll-trigger'));

async function loadMoreEvents() {
    const events = await fetchEvents(currentPage, currentEvent);
    if (events.length > 0) {
        renderEvents(events);
        currentPage++;
    }
}

// Event listeners for sidebar
document.querySelectorAll('.sidebar-item').forEach(item => {
    item.addEventListener('click', async () => {
        document.querySelectorAll('.sidebar-item').forEach(i => i.classList.remove('active'));
        item.classList.add('active');
        currentEvent = item.dataset.group;
        currentPage = 1;
        galleryContainer.innerHTML = '';
        await loadMoreEvents();
    });
});

// Initial load
loadMoreEvents();

// Modal functionality
const modal = document.querySelector('.modal');
const modalImg = modal.querySelector('img');
const closeBtn = document.querySelector('.close');
const prevBtn = document.querySelector('.prev');
const nextBtn = document.querySelector('.next');

let currentSlideIndex = 0;
let currentEventImages = [];

function openModal(imageSrc, images) {
    modal.style.display = "block";
    modalImg.src = imageSrc;
    currentEventImages = images;
    currentSlideIndex = currentEventImages.indexOf(imageSrc);
}

function navigateSlides(direction) {
    currentSlideIndex = (currentSlideIndex + direction + currentEventImages.length) % currentEventImages.length;
    modalImg.src = currentEventImages[currentSlideIndex];
}

closeBtn.onclick = () => modal.style.display = "none";
prevBtn.onclick = () => navigateSlides(-1);
nextBtn.onclick = () => navigateSlides(1);

// Close modal on escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        modal.style.display = "none";
    }
});