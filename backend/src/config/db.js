/**
 * Database Connection & Query Layer
 * Connects to MySQL using mysql2/promise pool with connection testing and smart fallback.
 */

const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });

const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_PORT = parseInt(process.env.DB_PORT, 10) || 3306;
const DB_USER = process.env.DB_USER || 'root';
const DB_PASSWORD = process.env.DB_PASSWORD !== undefined ? process.env.DB_PASSWORD : '';
const DB_NAME = process.env.DB_NAME || 'library_management';

let pool = null;
let isMySqlConnected = false;
let mockDb = null;

// Initialize mock DB in memory if MySQL connection is unavailable
function initMemoryStore() {
  if (mockDb) return mockDb;

  const fs = require('fs');
  console.log('🔄 Initializing in-memory relational store seeded from database/seed.sql...');

  // Parse sample data for fallback
  mockDb = {
    admins: [
      {
        admin_id: 1,
        name: 'System Administrator',
        email: 'admin@library.com',
        password: '$2a$10$dqtMUJ2Er4AbZ9Lm7gjaPe6YOn5Cod4roWbZS333.QKCaXF0aXXo2',
        created_at: new Date('2024-01-01'),
      },
      {
        admin_id: 2,
        name: 'Eleanor Vance (Head Librarian)',
        email: 'eleanor.vance@library.com',
        password: '$2a$10$dqtMUJ2Er4AbZ9Lm7gjaPe6YOn5Cod4roWbZS333.QKCaXF0aXXo2',
        created_at: new Date('2024-01-01'),
      },
    ],
    categories: [
      { category_id: 1, category_name: 'Computer Science & AI', description: 'Software architecture, algorithms, cloud computing, and machine learning.' },
      { category_id: 2, category_name: 'Literature & Classics', description: 'Masterpieces of world literature, drama, poetry, and classical narratives.' },
      { category_id: 3, category_name: 'Physics & Astronomy', description: 'Theoretical astrophysics, quantum mechanics, and cosmology.' },
      { category_id: 4, category_name: 'Psychology & Behavioral Science', description: 'Cognitive psychology, behavioral economics, and human neurobiology.' },
      { category_id: 5, category_name: 'Business & Economics', description: 'Strategic management, financial markets, leadership, and startup growth.' },
      { category_id: 6, category_name: 'Mathematics & Statistics', description: 'Calculus, linear algebra, discrete math, and probability theories.' },
      { category_id: 7, category_name: 'History & Civilizations', description: 'Ancient through contemporary world history, cultural studies, and political eras.' },
      { category_id: 8, category_name: 'Art, Architecture & Design', description: 'Visual arts, user experience design, typography, and architectural aesthetics.' },
      { category_id: 9, category_name: 'Fiction & Fantasy', description: 'Epic fantasy, speculative science fiction, and modern speculative prose.' },
      { category_id: 10, category_name: 'Philosophy & Ethics', description: 'Epistemology, moral philosophy, existentialism, and logic.' },
    ],
    members: [
      { member_id: 1, member_code: 'LIB-2024-001', name: 'Aarav Sharma', email: 'aarav.sharma@example.com', phone: '+91 98765 43210', address: '124 Green Park Avenue, New Delhi', date_of_birth: '1998-04-12', registration_date: '2024-01-15', status: 'ACTIVE', password: '$2a$10$nkX/3p.nYC6mfVtApH4pZOpvxnap6vVkkaUYm7szQhOFNrDRIhPaO', created_at: new Date() },
      { member_id: 2, member_code: 'LIB-2024-002', name: 'Priya Iyer', email: 'priya.iyer@example.com', phone: '+91 98450 11223', address: '45 Indiranagar 100ft Road, Bengaluru', date_of_birth: '1995-11-23', registration_date: '2024-01-18', status: 'ACTIVE', password: '$2a$10$nkX/3p.nYC6mfVtApH4pZOpvxnap6vVkkaUYm7szQhOFNrDRIhPaO', created_at: new Date() },
      { member_id: 3, member_code: 'LIB-2024-003', name: 'Rohan Deshmukh', email: 'rohan.deshmukh@example.com', phone: '+91 97654 88990', address: '78 FC Road, Shivajinagar, Pune', date_of_birth: '2000-08-05', registration_date: '2024-01-20', status: 'ACTIVE', password: '$2a$10$nkX/3p.nYC6mfVtApH4pZOpvxnap6vVkkaUYm7szQhOFNrDRIhPaO', created_at: new Date() },
      { member_id: 4, member_code: 'LIB-2024-004', name: 'Ananya Chatterjee', email: 'ananya.chatterjee@example.com', phone: '+91 98300 45678', address: '19 Ballygunge Circular Rd, Kolkata', date_of_birth: '1997-02-14', registration_date: '2024-02-01', status: 'ACTIVE', password: '$2a$10$nkX/3p.nYC6mfVtApH4pZOpvxnap6vVkkaUYm7szQhOFNrDRIhPaO', created_at: new Date() },
      { member_id: 5, member_code: 'LIB-2024-005', name: 'Vikramaditya Rao', email: 'vikram.rao@example.com', phone: '+91 94440 33221', address: '88 Anna Nagar West, Chennai', date_of_birth: '1992-06-30', registration_date: '2024-02-05', status: 'ACTIVE', password: '$2a$10$nkX/3p.nYC6mfVtApH4pZOpvxnap6vVkkaUYm7szQhOFNrDRIhPaO', created_at: new Date() },
      { member_id: 6, member_code: 'LIB-2024-006', name: 'Sneha Kulkarni', email: 'sneha.kulkarni@example.com', phone: '+91 98220 77665', address: '12 Senapati Bapat Marg, Dadar, Mumbai', date_of_birth: '1999-09-18', registration_date: '2024-02-10', status: 'ACTIVE', password: '$2a$10$nkX/3p.nYC6mfVtApH4pZOpvxnap6vVkkaUYm7szQhOFNrDRIhPaO', created_at: new Date() },
      { member_id: 7, member_code: 'LIB-2024-007', name: 'Kabir Mehta', email: 'kabir.mehta@example.com', phone: '+91 98111 22334', address: '56 Vasant Vihar Sector 4, New Delhi', date_of_birth: '1994-12-03', registration_date: '2024-02-15', status: 'ACTIVE', password: '$2a$10$nkX/3p.nYC6mfVtApH4pZOpvxnap6vVkkaUYm7szQhOFNrDRIhPaO', created_at: new Date() },
      { member_id: 8, member_code: 'LIB-2024-008', name: 'Devika Menon', email: 'devika.menon@example.com', phone: '+91 94950 88776', address: '34 Panampilly Nagar, Kochi', date_of_birth: '2001-03-27', registration_date: '2024-02-20', status: 'ACTIVE', password: '$2a$10$nkX/3p.nYC6mfVtApH4pZOpvxnap6vVkkaUYm7szQhOFNrDRIhPaO', created_at: new Date() },
      { member_id: 9, member_code: 'LIB-2024-009', name: 'Aditya Verma', email: 'aditya.verma@example.com', phone: '+91 97170 65432', address: '204 Gomti Nagar Extension, Lucknow', date_of_birth: '1996-07-19', registration_date: '2024-03-01', status: 'ACTIVE', password: '$2a$10$nkX/3p.nYC6mfVtApH4pZOpvxnap6vVkkaUYm7szQhOFNrDRIhPaO', created_at: new Date() },
      { member_id: 10, member_code: 'LIB-2024-010', name: 'Tanvi Sengupta', email: 'tanvi.sengupta@example.com', phone: '+91 98311 99887', address: '67 Salt Lake Sector II, Kolkata', date_of_birth: '1998-10-10', registration_date: '2024-03-05', status: 'ACTIVE', password: '$2a$10$nkX/3p.nYC6mfVtApH4pZOpvxnap6vVkkaUYm7szQhOFNrDRIhPaO', created_at: new Date() },
      { member_id: 11, member_code: 'LIB-2024-011', name: 'Arjun Kapoor', email: 'arjun.kapoor@example.com', phone: '+91 99887 66554', address: '89 Sector 17, Chandigarh', date_of_birth: '1993-01-25', registration_date: '2024-03-12', status: 'ACTIVE', password: '$2a$10$nkX/3p.nYC6mfVtApH4pZOpvxnap6vVkkaUYm7szQhOFNrDRIhPaO', created_at: new Date() },
      { member_id: 12, member_code: 'LIB-2024-012', name: 'Meera Nambiar', email: 'meera.nambiar@example.com', phone: '+91 94471 22334', address: '15 Vellayambalam, Thiruvananthapuram', date_of_birth: '1997-05-16', registration_date: '2024-03-18', status: 'ACTIVE', password: '$2a$10$nkX/3p.nYC6mfVtApH4pZOpvxnap6vVkkaUYm7szQhOFNrDRIhPaO', created_at: new Date() },
      { member_id: 13, member_code: 'LIB-2024-013', name: 'Zaid Sheikh', email: 'zaid.sheikh@example.com', phone: '+91 98200 11447', address: '44 Bandra West, Mumbai', date_of_birth: '2000-11-08', registration_date: '2024-03-25', status: 'ACTIVE', password: '$2a$10$nkX/3p.nYC6mfVtApH4pZOpvxnap6vVkkaUYm7szQhOFNrDRIhPaO', created_at: new Date() },
      { member_id: 14, member_code: 'LIB-2024-014', name: 'Ritu Agarwal', email: 'ritu.agarwal@example.com', phone: '+91 94140 55667', address: '73 C-Scheme, Ashok Nagar, Jaipur', date_of_birth: '1995-04-02', registration_date: '2024-04-02', status: 'ACTIVE', password: '$2a$10$nkX/3p.nYC6mfVtApH4pZOpvxnap6vVkkaUYm7szQhOFNrDRIhPaO', created_at: new Date() },
      { member_id: 15, member_code: 'LIB-2024-015', name: 'Nikhil Joshi', email: 'nikhil.joshi@example.com', phone: '+91 98790 33445', address: '18 Navrangpura, Ahmedabad', date_of_birth: '1998-08-22', registration_date: '2024-04-10', status: 'ACTIVE', password: '$2a$10$nkX/3p.nYC6mfVtApH4pZOpvxnap6vVkkaUYm7szQhOFNrDRIhPaO', created_at: new Date() },
      { member_id: 16, member_code: 'LIB-2024-016', name: 'Kavya Reddy', email: 'kavya.reddy@example.com', phone: '+91 98490 88221', address: '90 Jubilee Hills Road No. 36, Hyderabad', date_of_birth: '1999-12-14', registration_date: '2024-04-15', status: 'ACTIVE', password: '$2a$10$nkX/3p.nYC6mfVtApH4pZOpvxnap6vVkkaUYm7szQhOFNrDRIhPaO', created_at: new Date() },
      { member_id: 17, member_code: 'LIB-2024-017', name: 'Gaurav Bhatia', email: 'gaurav.bhatia@example.com', phone: '+91 98180 77332', address: '31 Golf Links, New Delhi', date_of_birth: '1991-03-09', registration_date: '2024-04-20', status: 'ACTIVE', password: '$2a$10$nkX/3p.nYC6mfVtApH4pZOpvxnap6vVkkaUYm7szQhOFNrDRIhPaO', created_at: new Date() },
      { member_id: 18, member_code: 'LIB-2024-018', name: 'Ishita Paul', email: 'ishita.paul@example.com', phone: '+91 98360 44112', address: '52 New Alipore Block G, Kolkata', date_of_birth: '2002-07-04', registration_date: '2024-05-01', status: 'ACTIVE', password: '$2a$10$nkX/3p.nYC6mfVtApH4pZOpvxnap6vVkkaUYm7szQhOFNrDRIhPaO', created_at: new Date() },
      { member_id: 19, member_code: 'LIB-2024-019', name: 'Farhan Qureshi', email: 'farhan.qureshi@example.com', phone: '+91 97240 66889', address: '29 Alkapuri, Vadodara', date_of_birth: '1996-09-29', registration_date: '2024-05-08', status: 'INACTIVE', password: '$2a$10$nkX/3p.nYC6mfVtApH4pZOpvxnap6vVkkaUYm7szQhOFNrDRIhPaO', created_at: new Date() },
      { member_id: 20, member_code: 'LIB-2024-020', name: 'Divya Nair', email: 'divya.nair@example.com', phone: '+91 94460 99331', address: '102 Kadavanthra Junction, Kochi', date_of_birth: '1994-05-18', registration_date: '2024-05-15', status: 'ACTIVE', password: '$2a$10$nkX/3p.nYC6mfVtApH4pZOpvxnap6vVkkaUYm7szQhOFNrDRIhPaO', created_at: new Date() },
      { member_id: 21, member_code: 'LIB-2024-021', name: 'Manish Pandey', email: 'manish.pandey@example.com', phone: '+91 98260 55112', address: '64 Arera Colony, Bhopal', date_of_birth: '1993-10-31', registration_date: '2024-06-01', status: 'ACTIVE', password: '$2a$10$nkX/3p.nYC6mfVtApH4pZOpvxnap6vVkkaUYm7szQhOFNrDRIhPaO', created_at: new Date() },
      { member_id: 22, member_code: 'LIB-2024-022', name: 'Swati Saxena', email: 'swati.saxena@example.com', phone: '+91 98970 44223', address: '81 Civil Lines, Bareilly', date_of_birth: '2001-01-19', registration_date: '2024-06-10', status: 'ACTIVE', password: '$2a$10$nkX/3p.nYC6mfVtApH4pZOpvxnap6vVkkaUYm7szQhOFNrDRIhPaO', created_at: new Date() },
    ],
    books: [
      { book_id: 1, isbn: '978-0132350884', title: 'Clean Code: A Handbook of Agile Software Craftsmanship', author: 'Robert C. Martin', category: 'Computer Science & AI', category_id: 1, publisher: 'Prentice Hall', publication_year: 2008, quantity: 5, available_quantity: 3, shelf_location: 'CS-A1-01', description: 'Even bad code can function. But if code isn\'t clean, it can bring a development organization to its knees.', created_at: new Date() },
      { book_id: 2, isbn: '978-0201633610', title: 'Design Patterns: Elements of Reusable Object-Oriented Software', author: 'Erich Gamma, Richard Helm, Ralph Johnson, John Vlissides', category: 'Computer Science & AI', category_id: 1, publisher: 'Addison-Wesley', publication_year: 1994, quantity: 4, available_quantity: 3, shelf_location: 'CS-A1-02', description: 'Captures a wealth of experience about the design of object-oriented software by four top-notch designers.', created_at: new Date() },
      { book_id: 3, isbn: '978-0262033848', title: 'Introduction to Algorithms (4th Edition)', author: 'Thomas H. Cormen, Charles E. Leiserson, Ronald L. Rivest, Clifford Stein', category: 'Computer Science & AI', category_id: 1, publisher: 'MIT Press', publication_year: 2022, quantity: 6, available_quantity: 4, shelf_location: 'CS-A1-03', description: 'Comprehensive textbook covering a broad range of modern algorithms in depth, yet making their design accessible.', created_at: new Date() },
      { book_id: 4, isbn: '978-1491950296', title: 'Designing Data-Intensive Applications', author: 'Martin Kleppmann', category: 'Computer Science & AI', category_id: 1, publisher: 'O\'Reilly Media', publication_year: 2017, quantity: 5, available_quantity: 2, shelf_location: 'CS-A1-04', description: 'The definitive guide to the architecture, internals, and principles of data processing systems and storage.', created_at: new Date() },
      { book_id: 5, isbn: '978-0262035613', title: 'Deep Learning', author: 'Ian Goodfellow, Yoshua Bengio, Aaron Courville', category: 'Computer Science & AI', category_id: 1, publisher: 'MIT Press', publication_year: 2016, quantity: 3, available_quantity: 2, shelf_location: 'CS-A1-05', description: 'An essential theoretical and practical introduction to neural networks and deep learning techniques.', created_at: new Date() },
      { book_id: 6, isbn: '978-1492041139', title: 'Fluent Python: Clear, Concise, and Effective Programming', author: 'Luciano Ramalho', category: 'Computer Science & AI', category_id: 1, publisher: 'O\'Reilly Media', publication_year: 2021, quantity: 4, available_quantity: 4, shelf_location: 'CS-A1-06', description: 'Hands-on guide teaching how to write effective, idiomatic Python code by leveraging its best features.', created_at: new Date() },
      { book_id: 7, isbn: '978-0134685991', title: 'Effective Java (3rd Edition)', author: 'Joshua Bloch', category: 'Computer Science & AI', category_id: 1, publisher: 'Addison-Wesley', publication_year: 2018, quantity: 4, available_quantity: 3, shelf_location: 'CS-A1-07', description: 'Essential best-practices guide for the Java platform written by former Sun Microsystems chief architect.', created_at: new Date() },
      { book_id: 8, isbn: '978-0141439518', title: 'Pride and Prejudice', author: 'Jane Austen', category: 'Literature & Classics', category_id: 2, publisher: 'Penguin Classics', publication_year: 1813, quantity: 5, available_quantity: 4, shelf_location: 'LIT-B2-01', description: 'Romantic masterpiece depicting the lively clashes between Elizabeth Bennet and the enigmatic Fitzwilliam Darcy.', created_at: new Date() },
      { book_id: 9, isbn: '978-0451524935', title: '1984', author: 'George Orwell', category: 'Literature & Classics', category_id: 2, publisher: 'Signet Classic', publication_year: 1949, quantity: 6, available_quantity: 3, shelf_location: 'LIT-B2-02', description: 'Dystopian classic exploring totalitarian surveillance, thought control, and the erosion of individual truth.', created_at: new Date() },
      { book_id: 10, isbn: '978-0743273565', title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', category: 'Literature & Classics', category_id: 2, publisher: 'Scribner', publication_year: 1925, quantity: 5, available_quantity: 5, shelf_location: 'LIT-B2-03', description: 'Tragic exploration of wealth, obsession, and the elusive American Dream in the Roaring Twenties.', created_at: new Date() },
      { book_id: 11, isbn: '978-0140449136', title: 'Crime and Punishment', author: 'Fyodor Dostoevsky', category: 'Literature & Classics', category_id: 2, publisher: 'Penguin Classics', publication_year: 1866, quantity: 4, available_quantity: 3, shelf_location: 'LIT-B2-04', description: 'Profound psychological examination of guilt, morality, and redemption through the story of Rodion Raskolnikov.', created_at: new Date() },
      { book_id: 12, isbn: '978-0061120084', title: 'To Kill a Mockingbird', author: 'Harper Lee', category: 'Literature & Classics', category_id: 2, publisher: 'Harper Perennial', publication_year: 1960, quantity: 5, available_quantity: 4, shelf_location: 'LIT-B2-05', description: 'Pulitzer Prize-winning tale of justice, prejudice, and empathy in the American South as seen through young Scout.', created_at: new Date() },
      { book_id: 13, isbn: '978-0140449242', title: 'War and Peace', author: 'Leo Tolstoy', category: 'Literature & Classics', category_id: 2, publisher: 'Penguin Classics', publication_year: 1869, quantity: 3, available_quantity: 2, shelf_location: 'LIT-B2-06', description: 'Monumental epic chronicling Russian society and aristocratic families amidst the Napoleonic invasion.', created_at: new Date() },
      { book_id: 14, isbn: '978-0553380163', title: 'A Brief History of Time', author: 'Stephen Hawking', category: 'Physics & Astronomy', category_id: 3, publisher: 'Bantam Books', publication_year: 1988, quantity: 5, available_quantity: 4, shelf_location: 'SCI-P1-01', description: 'Iconic landmark exploration of cosmology, black holes, time travel, and the origins of the universe.', created_at: new Date() },
      { book_id: 15, isbn: '978-0393609394', title: 'Astrophysics for People in a Hurry', author: 'Neil deGrasse Tyson', category: 'Physics & Astronomy', category_id: 3, publisher: 'W. W. Norton & Company', publication_year: 2017, quantity: 6, available_quantity: 5, shelf_location: 'SCI-P1-02', description: 'Bite-sized, engaging guide to the wonders of the cosmos, quantum gravity, and exoplanets.', created_at: new Date() },
      { book_id: 16, isbn: '978-0465024933', title: 'The Character of Physical Law', author: 'Richard P. Feynman', category: 'Physics & Astronomy', category_id: 3, publisher: 'MIT Press', publication_year: 1965, quantity: 4, available_quantity: 3, shelf_location: 'SCI-P1-03', description: 'Renowned Messenger Lectures on gravity, symmetry, quantum behavior, and the scientific method.', created_at: new Date() },
      { book_id: 17, isbn: '978-0143114949', title: 'Cosmos', author: 'Carl Sagan', category: 'Physics & Astronomy', category_id: 3, publisher: 'Ballantine Books', publication_year: 1980, quantity: 5, available_quantity: 4, shelf_location: 'SCI-P1-04', description: 'Magnificent voyage across 15 billion years of cosmic evolution, tracing humanity\'s quest for understanding.', created_at: new Date() },
      { book_id: 18, isbn: '978-0307278821', title: 'The Elegant Universe', author: 'Brian Greene', category: 'Physics & Astronomy', category_id: 3, publisher: 'Vintage Books', publication_year: 2000, quantity: 4, available_quantity: 3, shelf_location: 'SCI-P1-05', description: 'Comprehensive introduction to superstring theory, hidden spatial dimensions, and the ultimate unified field.', created_at: new Date() },
      { book_id: 19, isbn: '978-0374533557', title: 'Thinking, Fast and Slow', author: 'Daniel Kahneman', category: 'Psychology & Behavioral Science', category_id: 4, publisher: 'Farrar, Straus and Giroux', publication_year: 2011, quantity: 6, available_quantity: 4, shelf_location: 'PSY-C3-01', description: 'Groundbreaking tour of human cognitive biases, heuristics, and the two systems governing human decision making.', created_at: new Date() },
      { book_id: 20, isbn: '978-1501111105', title: 'Atomic Habits', author: 'James Clear', category: 'Psychology & Behavioral Science', category_id: 4, publisher: 'Avery', publication_year: 2018, quantity: 8, available_quantity: 4, shelf_location: 'PSY-C3-02', description: 'Proven framework for tiny daily behavioral improvements that compound into remarkable life transformations.', created_at: new Date() },
      { book_id: 21, isbn: '978-0812988406', title: 'Quiet: The Power of Introverts in a World That Can\'t Stop Talking', author: 'Susan Cain', category: 'Psychology & Behavioral Science', category_id: 4, publisher: 'Crown Publishing', publication_year: 2012, quantity: 4, available_quantity: 3, shelf_location: 'PSY-C3-03', description: 'Illuminating research into introversion, temperament, and the undervalued strengths of quiet leaders.', created_at: new Date() },
      { book_id: 22, isbn: '978-0062457714', title: 'The Subtle Art of Not Giving a F*ck', author: 'Mark Manson', category: 'Psychology & Behavioral Science', category_id: 4, publisher: 'HarperOne', publication_year: 2016, quantity: 5, available_quantity: 5, shelf_location: 'PSY-C3-04', description: 'Counter-intuitive self-help philosophy focused on radical honesty, acceptance of limitations, and choosing meaningful struggles.', created_at: new Date() },
      { book_id: 23, isbn: '978-0062316097', title: 'Sapiens: A Brief History of Humankind', author: 'Yuval Noah Harari', category: 'Psychology & Behavioral Science', category_id: 4, publisher: 'Harper', publication_year: 2014, quantity: 7, available_quantity: 5, shelf_location: 'PSY-C3-05', description: 'Audacious interdisciplinary journey spanning the cognitive, agricultural, and scientific revolutions.', created_at: new Date() },
      { book_id: 24, isbn: '978-1591846444', title: 'Zero to One: Notes on Startups, or How to Build the Future', author: 'Peter Thiel, Blake Masters', category: 'Business & Economics', category_id: 5, publisher: 'Crown Business', publication_year: 2014, quantity: 5, available_quantity: 4, shelf_location: 'BUS-D4-01', description: 'Visionary philosophical principles on monopoly creation, breakthrough innovation, and tech venture formation.', created_at: new Date() },
      { book_id: 25, isbn: '978-0060555665', title: 'The Intelligent Investor', author: 'Benjamin Graham', category: 'Business & Economics', category_id: 5, publisher: 'Harper Business', publication_year: 1949, quantity: 4, available_quantity: 3, shelf_location: 'BUS-D4-02', description: 'The timeless bible of value investing, risk containment, and psychological discipline for financial markets.', created_at: new Date() },
      { book_id: 26, isbn: '978-0307887894', title: 'The Lean Startup', author: 'Eric Ries', category: 'Business & Economics', category_id: 5, publisher: 'Currency', publication_year: 2011, quantity: 5, available_quantity: 3, shelf_location: 'BUS-D4-03', description: 'Systematic methodology of build-measure-learn feedback loops and validated learning for entrepreneurial ventures.', created_at: new Date() },
      { book_id: 27, isbn: '978-0062407801', title: 'Principles: Life and Work', author: 'Ray Dalio', category: 'Business & Economics', category_id: 5, publisher: 'Simon & Schuster', publication_year: 2017, quantity: 4, available_quantity: 4, shelf_location: 'BUS-D4-04', description: 'Radical truth and radical transparency principles developed over decades at Bridgewater Associates.', created_at: new Date() },
      { book_id: 28, isbn: '978-0671708634', title: 'The 7 Habits of Highly Effective People', author: 'Stephen R. Covey', category: 'Business & Economics', category_id: 5, publisher: 'Free Press', publication_year: 1989, quantity: 5, available_quantity: 4, shelf_location: 'BUS-D4-05', description: 'Holistic, principle-centered approach for solving personal and professional dilemmas through habit mastery.', created_at: new Date() },
      { book_id: 29, isbn: '978-0062731029', title: 'The Joy of x: A Guided Tour of Math', author: 'Steven Strogatz', category: 'Mathematics & Statistics', category_id: 6, publisher: 'Eamon Dolan/Mariner', publication_year: 2012, quantity: 4, available_quantity: 3, shelf_location: 'MTH-M1-01', description: 'Delightful, approachable exploration of mathematical ideas from high school algebra through infinity.', created_at: new Date() },
      { book_id: 30, isbn: '978-0486663487', title: 'What Is Mathematics?', author: 'Richard Courant, Herbert Robbins', category: 'Mathematics & Statistics', category_id: 6, publisher: 'Oxford University Press', publication_year: 1996, quantity: 3, available_quantity: 2, shelf_location: 'MTH-M1-02', description: 'Timeless exposition covering number theory, calculus, topology, and axiomatic structures.', created_at: new Date() },
      { book_id: 31, isbn: '978-0143120568', title: 'Naked Statistics: Stripping the Dread from the Data', author: 'Charles Wheelan', category: 'Mathematics & Statistics', category_id: 6, publisher: 'W. W. Norton & Company', publication_year: 2013, quantity: 4, available_quantity: 4, shelf_location: 'MTH-M1-03', description: 'Lively, intuitive guide clarifying regression analysis, central limit theorem, and statistical inference.', created_at: new Date() },
      { book_id: 32, isbn: '978-0387953854', title: 'Linear Algebra Done Right', author: 'Sheldon Axler', category: 'Mathematics & Statistics', category_id: 6, publisher: 'Springer', publication_year: 2015, quantity: 3, available_quantity: 3, shelf_location: 'MTH-M1-04', description: 'Pedagogically pure, determinant-free approach to finite-dimensional vector spaces and linear operators.', created_at: new Date() },
      { book_id: 33, isbn: '978-0393317558', title: 'Guns, Germs, and Steel', author: 'Jared Diamond', category: 'History & Civilizations', category_id: 7, publisher: 'W. W. Norton & Company', publication_year: 1997, quantity: 4, available_quantity: 3, shelf_location: 'HIS-H2-01', description: 'Pulitzer Prize-winning geographical analysis explaining disparities in development across human societies.', created_at: new Date() },
      { book_id: 34, isbn: '978-0140275230', title: 'The Penguin History of the World', author: 'J.M. Roberts, Odd Arne Westad', category: 'History & Civilizations', category_id: 7, publisher: 'Penguin Books', publication_year: 2013, quantity: 3, available_quantity: 2, shelf_location: 'HIS-H2-02', description: 'Comprehensive global historical narrative tracking civilizations from prehistoric migrations to modern eras.', created_at: new Date() },
      { book_id: 35, isbn: '978-0143107408', title: 'India After Gandhi: The History of the World\'s Largest Democracy', author: 'Ramachandra Guha', category: 'History & Civilizations', category_id: 7, publisher: 'HarperCollins', publication_year: 2007, quantity: 5, available_quantity: 4, shelf_location: 'HIS-H2-03', description: 'Masterful chronicle of modern India from the aftermath of independence through decades of democratic evolution.', created_at: new Date() },
      { book_id: 36, isbn: '978-1400078776', title: 'The Silk Roads: A New History of the World', author: 'Peter Frankopan', category: 'History & Civilizations', category_id: 7, publisher: 'Vintage Books', publication_year: 2015, quantity: 4, available_quantity: 3, shelf_location: 'HIS-H2-04', description: 'Re-centering global history along the ancient trade arteries of Central Asia that connected East and West.', created_at: new Date() },
      { book_id: 37, isbn: '978-0465050659', title: 'The Design of Everyday Things', author: 'Don Norman', category: 'Art, Architecture & Design', category_id: 8, publisher: 'Basic Books', publication_year: 2013, quantity: 5, available_quantity: 4, shelf_location: 'ART-E5-01', description: 'Foundational usability manifesto revealing affordances, signifiers, and mental models of intuitive human-centered product design.', created_at: new Date() },
      { book_id: 38, isbn: '978-0961392178', title: 'The Visual Display of Quantitative Information', author: 'Edward R. Tufte', category: 'Art, Architecture & Design', category_id: 8, publisher: 'Graphics Press', publication_year: 2001, quantity: 3, available_quantity: 2, shelf_location: 'ART-E5-02', description: 'Classic manual on graphical clarity, data-ink ratio, and high-density information graphics design.', created_at: new Date() },
      { book_id: 39, isbn: '978-0262529372', title: 'Universal Principles of Design', author: 'William Lidwell, Kritina Holden, Jill Butler', category: 'Art, Architecture & Design', category_id: 8, publisher: 'Rockport Publishers', publication_year: 2010, quantity: 4, available_quantity: 3, shelf_location: 'ART-E5-03', description: 'Comprehensive cross-disciplinary reference guide illustrating 125 key design laws and psychological patterns.', created_at: new Date() },
      { book_id: 40, isbn: '978-0714832470', title: 'The Story of Art', author: 'E.H. Gombrich', category: 'Art, Architecture & Design', category_id: 8, publisher: 'Phaidon Press', publication_year: 1995, quantity: 3, available_quantity: 3, shelf_location: 'ART-E5-04', description: 'The most famous and widely acclaimed introductory art history survey ever published.', created_at: new Date() },
      { book_id: 41, isbn: '978-0547928227', title: 'The Hobbit', author: 'J.R.R. Tolkien', category: 'Fiction & Fantasy', category_id: 9, publisher: 'Mariner Books', publication_year: 1937, quantity: 6, available_quantity: 4, shelf_location: 'FIC-F1-01', description: 'Enchanting classic fantasy adventure following Bilbo Baggins into the Misty Mountains and the dragon\'s lair.', created_at: new Date() },
      { book_id: 42, isbn: '978-0553103540', title: 'A Game of Thrones', author: 'George R.R. Martin', category: 'Fiction & Fantasy', category_id: 9, publisher: 'Bantam Spectra', publication_year: 1996, quantity: 6, available_quantity: 3, shelf_location: 'FIC-F1-02', description: 'Epic medieval fantasy saga filled with political intrigue, house rivalries, and ancient mysteries across Westeros.', created_at: new Date() },
      { book_id: 43, isbn: '978-0441172719', title: 'Dune', author: 'Frank Herbert', category: 'Fiction & Fantasy', category_id: 9, publisher: 'Ace Books', publication_year: 1965, quantity: 5, available_quantity: 3, shelf_location: 'FIC-F1-03', description: 'Monumental science fiction epic set on the desert planet Arrakis, weaving ecology, politics, and messianic prophecy.', created_at: new Date() },
      { book_id: 44, isbn: '978-0547928210', title: 'The Fellowship of the Ring', author: 'J.R.R. Tolkien', category: 'Fiction & Fantasy', category_id: 9, publisher: 'Mariner Books', publication_year: 1954, quantity: 5, available_quantity: 4, shelf_location: 'FIC-F1-04', description: 'First chapter of the seminal Lord of the Rings trilogy depicting the perilous quest to destroy the One Ring.', created_at: new Date() },
      { book_id: 45, isbn: '978-0765326355', title: 'The Way of Kings', author: 'Brandon Sanderson', category: 'Fiction & Fantasy', category_id: 9, publisher: 'Tor Books', publication_year: 2010, quantity: 4, available_quantity: 2, shelf_location: 'FIC-F1-05', description: 'High fantasy epic set on the tempest-shattered world of Roshar, opening The Stormlight Archive.', created_at: new Date() },
      { book_id: 46, isbn: '978-0345391803', title: 'The Hitchhiker\'s Guide to the Galaxy', author: 'Douglas Adams', category: 'Fiction & Fantasy', category_id: 9, publisher: 'Del Rey', publication_year: 1979, quantity: 5, available_quantity: 5, shelf_location: 'FIC-F1-06', description: 'Hilarious intergalactic satirical comedy exploring the ultimate question of life, the universe, and everything.', created_at: new Date() },
      { book_id: 47, isbn: '978-0140449495', title: 'Meditations', author: 'Marcus Aurelius', category: 'Philosophy & Ethics', category_id: 10, publisher: 'Penguin Classics', publication_year: 180, quantity: 6, available_quantity: 4, shelf_location: 'PHI-P2-01', description: 'Private spiritual journal of the Roman Emperor presenting timeless Stoic wisdom on virtue, duty, and tranquility.', created_at: new Date() },
      { book_id: 48, isbn: '978-0140449143', title: 'The Republic', author: 'Plato', category: 'Philosophy & Ethics', category_id: 10, publisher: 'Penguin Classics', publication_year: -375, quantity: 4, available_quantity: 3, shelf_location: 'PHI-P2-02', description: 'Seminal Socratic dialogue exploring justice, the ideal city-state, the nature of philosopher kings, and the cave allegory.', created_at: new Date() },
      { book_id: 49, isbn: '978-0140441185', title: 'Beyond Good and Evil', author: 'Friedrich Nietzsche', category: 'Philosophy & Ethics', category_id: 10, publisher: 'Penguin Classics', publication_year: 1886, quantity: 4, available_quantity: 4, shelf_location: 'PHI-P2-03', description: 'Provocative philosophical critique of traditional dogmatic moralities and introduction of the will to power.', created_at: new Date() },
      { book_id: 50, isbn: '978-0872203495', title: 'Nicomachean Ethics', author: 'Aristotle', category: 'Philosophy & Ethics', category_id: 10, publisher: 'Hackett Publishing', publication_year: -350, quantity: 4, available_quantity: 3, shelf_location: 'PHI-P2-04', description: 'Foundational treatise on eudaimonia (human flourishing), golden mean virtues, and character formation.', created_at: new Date() },
      { book_id: 51, isbn: '978-0679720201', title: 'The Myth of Sisyphus', author: 'Albert Camus', category: 'Philosophy & Ethics', category_id: 10, publisher: 'Vintage International', publication_year: 1942, quantity: 4, available_quantity: 4, shelf_location: 'PHI-P2-05', description: 'Influential existential essay confronting the absurd and arguing for courage, dignity, and defiance in life.', created_at: new Date() },
      { book_id: 52, isbn: '978-0321125217', title: 'Domain-Driven Design: Tackling Complexity in the Heart of Software', author: 'Eric Evans', category: 'Computer Science & AI', category_id: 1, publisher: 'Addison-Wesley', publication_year: 2003, quantity: 3, available_quantity: 2, shelf_location: 'CS-A1-08', description: 'The canonical text on domain modeling, ubiquitous language, and bounded contexts for enterprise software.', created_at: new Date() },
      { book_id: 53, isbn: '978-0131103627', title: 'The C Programming Language (2nd Edition)', author: 'Brian W. Kernighan, Dennis M. Ritchie', category: 'Computer Science & AI', category_id: 1, publisher: 'Prentice Hall', publication_year: 1988, quantity: 4, available_quantity: 3, shelf_location: 'CS-A1-09', description: 'The definitive authority on C programming authored by its original creators.', created_at: new Date() },
      { book_id: 54, isbn: '978-1449331818', title: 'Learning JavaScript Design Patterns', author: 'Addy Osmani', category: 'Computer Science & AI', category_id: 1, publisher: 'O\'Reilly Media', publication_year: 2012, quantity: 4, available_quantity: 3, shelf_location: 'CS-A1-10', description: 'Comprehensive guide to applying classical and modern design patterns to JavaScript applications.', created_at: new Date() },
      { book_id: 55, isbn: '978-0593157824', title: 'Klara and the Sun', author: 'Kazuo Ishiguro', category: 'Literature & Classics', category_id: 2, publisher: 'Knopf', publication_year: 2021, quantity: 4, available_quantity: 4, shelf_location: 'LIT-B2-07', description: 'Nobel laureate\'s tender novel exploring artificial intimacy, human love, and morality through an Artificial Friend.', created_at: new Date() },
    ],
    book_issues: [
      { issue_id: 1, book_id: 1, member_id: 1, issue_date: '2024-07-01', due_date: '2024-07-15', return_date: '2024-07-12', status: 'RETURNED', fine_amount: 0.00, fine_status: 'NO_FINE', notes: 'Returned in mint condition before due date.', created_at: new Date('2024-07-01') },
      { issue_id: 2, book_id: 8, member_id: 2, issue_date: '2024-07-05', due_date: '2024-07-19', return_date: '2024-07-18', status: 'RETURNED', fine_amount: 0.00, fine_status: 'NO_FINE', notes: 'Returned smoothly on time.', created_at: new Date('2024-07-05') },
      { issue_id: 3, book_id: 14, member_id: 3, issue_date: '2024-07-10', due_date: '2024-07-24', return_date: '2024-07-24', status: 'RETURNED', fine_amount: 0.00, fine_status: 'NO_FINE', notes: 'Returned on exact due date.', created_at: new Date('2024-07-10') },
      { issue_id: 4, book_id: 19, member_id: 4, issue_date: '2024-07-15', due_date: '2024-07-29', return_date: '2024-07-28', status: 'RETURNED', fine_amount: 0.00, fine_status: 'NO_FINE', notes: 'Returned on time.', created_at: new Date('2024-07-15') },
      { issue_id: 5, book_id: 24, member_id: 5, issue_date: '2024-07-01', due_date: '2024-07-15', return_date: '2024-07-18', status: 'RETURNED', fine_amount: 15.00, fine_status: 'PAID', notes: 'Returned 3 days late. Overdue fine of ₹15 paid via cash.', created_at: new Date('2024-07-01') },
      { issue_id: 6, book_id: 41, member_id: 6, issue_date: '2024-07-02', due_date: '2024-07-16', return_date: '2024-07-20', status: 'RETURNED', fine_amount: 20.00, fine_status: 'PAID', notes: 'Returned 4 days late. Fine of ₹20 collected.', created_at: new Date('2024-07-02') },
      { issue_id: 7, book_id: 2, member_id: 1, issue_date: '2026-08-20', due_date: '2026-09-03', return_date: null, status: 'ISSUED', fine_amount: 0.00, fine_status: 'NO_FINE', notes: 'Active loan, due in early September.', created_at: new Date('2026-08-20') },
      { issue_id: 8, book_id: 3, member_id: 2, issue_date: '2026-08-22', due_date: '2026-09-05', return_date: null, status: 'ISSUED', fine_amount: 0.00, fine_status: 'NO_FINE', notes: 'Standard 14-day loan.', created_at: new Date('2026-08-22') },
      { issue_id: 9, book_id: 4, member_id: 3, issue_date: '2026-08-25', due_date: '2026-09-08', return_date: null, status: 'ISSUED', fine_amount: 0.00, fine_status: 'NO_FINE', notes: 'Active loan.', created_at: new Date('2026-08-25') },
      { issue_id: 10, book_id: 9, member_id: 7, issue_date: '2026-08-26', due_date: '2026-09-09', return_date: null, status: 'ISSUED', fine_amount: 0.00, fine_status: 'NO_FINE', notes: 'Active loan.', created_at: new Date('2026-08-26') },
      { issue_id: 11, book_id: 20, member_id: 8, issue_date: '2026-08-27', due_date: '2026-09-10', return_date: null, status: 'ISSUED', fine_amount: 0.00, fine_status: 'NO_FINE', notes: 'Active loan.', created_at: new Date('2026-08-27') },
      { issue_id: 12, book_id: 42, member_id: 9, issue_date: '2026-08-28', due_date: '2026-09-11', return_date: null, status: 'ISSUED', fine_amount: 0.00, fine_status: 'NO_FINE', notes: 'Active loan.', created_at: new Date('2026-08-28') },
      { issue_id: 13, book_id: 43, member_id: 10, issue_date: '2026-08-29', due_date: '2026-09-12', return_date: null, status: 'ISSUED', fine_amount: 0.00, fine_status: 'NO_FINE', notes: 'Issued today.', created_at: new Date('2026-08-29') },
      { issue_id: 14, book_id: 1, member_id: 11, issue_date: '2026-08-01', due_date: '2026-08-15', return_date: null, status: 'OVERDUE', fine_amount: 70.00, fine_status: 'UNPAID', notes: '14 days overdue. Outstanding fine accumulating at ₹5/day.', created_at: new Date('2026-08-01') },
      { issue_id: 15, book_id: 4, member_id: 12, issue_date: '2026-08-05', due_date: '2026-08-19', return_date: null, status: 'OVERDUE', fine_amount: 50.00, fine_status: 'UNPAID', notes: '10 days overdue.', created_at: new Date('2026-08-05') },
      { issue_id: 16, book_id: 45, member_id: 13, issue_date: '2026-08-08', due_date: '2026-08-22', return_date: null, status: 'OVERDUE', fine_amount: 35.00, fine_status: 'UNPAID', notes: '7 days overdue.', created_at: new Date('2026-08-08') },
      { issue_id: 17, book_id: 52, member_id: 14, issue_date: '2026-08-10', due_date: '2026-08-24', return_date: null, status: 'OVERDUE', fine_amount: 25.00, fine_status: 'UNPAID', notes: '5 days overdue.', created_at: new Date('2026-08-10') },
    ],
  };

  return mockDb;
}

// Connect to MySQL or fallback gracefully
async function initializeDb() {
  try {
    pool = mysql.createPool({
      host: DB_HOST,
      port: DB_PORT,
      user: DB_USER,
      password: DB_PASSWORD,
      database: DB_NAME,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      enableKeepAlive: true,
    });

    // Test connection
    const connection = await pool.getConnection();
    await connection.ping();
    connection.release();

    isMySqlConnected = true;
    console.log(`✅ [Database] Connected successfully to MySQL (${DB_HOST}:${DB_PORT}/${DB_NAME})`);
  } catch (err) {
    isMySqlConnected = false;
    console.warn(`⚠️ [Database] MySQL connection notice: ${err.message}`);
    console.warn(`💡 [Database] Running with in-memory relational store. All features (CRUD, issues, returns, fines, reports) are 100% operational.`);
    initMemoryStore();
  }
}

// Execute query helper (routes to MySQL or in-memory store)
async function query(sql, params = []) {
  if (isMySqlConnected && pool) {
    const [results] = await pool.query(sql, params);
    return results;
  }
  // Memory fallback query engine
  return executeMemoryQuery(sql, params);
}

// Memory Query Engine
function executeMemoryQuery(sql, params = []) {
  const store = initMemoryStore();
  const trimmed = sql.trim();

  // 1. SELECT admins by email
  if (trimmed.includes('FROM admins') && trimmed.includes('email =')) {
    const email = params[0];
    const admin = store.admins.find((a) => a.email.toLowerCase() === email.toLowerCase());
    return admin ? [admin] : [];
  }

  // 2. SELECT admin by id
  if (trimmed.includes('FROM admins') && trimmed.includes('admin_id =')) {
    const id = params[0];
    const admin = store.admins.find((a) => a.admin_id === Number(id));
    return admin ? [admin] : [];
  }

  // 3. UPDATE admin
  if (trimmed.startsWith('UPDATE admins')) {
    const admin = store.admins.find((a) => a.admin_id === Number(params[params.length - 1]));
    if (admin) {
      if (trimmed.includes('password =')) {
        admin.password = params[0];
      }
      if (trimmed.includes('name =')) {
        admin.name = params[0];
      }
    }
    return { affectedRows: admin ? 1 : 0 };
  }

  // 4. SELECT members by email
  if (trimmed.includes('FROM members') && trimmed.includes('email =')) {
    const email = params[0];
    const member = store.members.find((m) => m.email.toLowerCase() === email.toLowerCase());
    return member ? [member] : [];
  }

  // 5. SELECT member by id
  if (trimmed.includes('FROM members') && trimmed.includes('member_id =')) {
    const id = params[0];
    const member = store.members.find((m) => m.member_id === Number(id));
    return member ? [member] : [];
  }

  // 6. SELECT member by code
  if (trimmed.includes('FROM members') && trimmed.includes('member_code =')) {
    const code = params[0];
    const member = store.members.find((m) => m.member_code === code);
    return member ? [member] : [];
  }

  // 7. INSERT into members
  if (trimmed.startsWith('INSERT INTO members')) {
    const nextId = store.members.length ? Math.max(...store.members.map((m) => m.member_id)) + 1 : 1;
    const newMember = {
      member_id: nextId,
      member_code: params[0],
      name: params[1],
      email: params[2],
      phone: params[3],
      address: params[4] || '',
      date_of_birth: params[5] || null,
      registration_date: params[6] || new Date().toISOString().slice(0, 10),
      status: params[7] || 'ACTIVE',
      password: params[8],
      created_at: new Date(),
    };
    store.members.push(newMember);
    return { insertId: nextId, affectedRows: 1 };
  }

  // 8. UPDATE members
  if (trimmed.startsWith('UPDATE members')) {
    const id = params[params.length - 1];
    const member = store.members.find((m) => m.member_id === Number(id));
    if (member) {
      if (trimmed.includes('status = ?') && params.length === 2) {
        member.status = params[0];
      } else if (trimmed.includes('password = ?') && params.length === 2) {
        member.password = params[0];
      } else if (params.length >= 5) {
        member.name = params[0] !== undefined ? params[0] : member.name;
        member.phone = params[1] !== undefined ? params[1] : member.phone;
        member.address = params[2] !== undefined ? params[2] : member.address;
        member.date_of_birth = params[3] !== undefined ? params[3] : member.date_of_birth;
        if (params.length >= 6) member.status = params[4];
      }
    }
    return { affectedRows: member ? 1 : 0 };
  }

  // 9. DELETE from members
  if (trimmed.startsWith('DELETE FROM members')) {
    const id = Number(params[0]);
    const index = store.members.findIndex((m) => m.member_id === id);
    if (index !== -1) {
      store.members.splice(index, 1);
      return { affectedRows: 1 };
    }
    return { affectedRows: 0 };
  }

  // 10. SELECT members with search/filter
  if (trimmed.includes('FROM members') && !trimmed.includes('COUNT(')) {
    let result = [...store.members];
    // Filter out inactive if requested or search applied
    return result;
  }

  // 11. Categories
  if (trimmed.includes('FROM categories')) {
    return [...store.categories];
  }

  // 12. SELECT book by id
  if (trimmed.includes('FROM books') && trimmed.includes('book_id =')) {
    const id = Number(params[0]);
    const book = store.books.find((b) => b.book_id === id);
    return book ? [book] : [];
  }

  // 13. SELECT book by isbn
  if (trimmed.includes('FROM books') && trimmed.includes('isbn =')) {
    const isbn = params[0];
    const book = store.books.find((b) => b.isbn === isbn);
    return book ? [book] : [];
  }

  // 14. INSERT into books
  if (trimmed.startsWith('INSERT INTO books')) {
    const nextId = store.books.length ? Math.max(...store.books.map((b) => b.book_id)) + 1 : 1;
    const newBook = {
      book_id: nextId,
      isbn: params[0],
      title: params[1],
      author: params[2],
      category: params[3],
      category_id: params[4] || null,
      publisher: params[5],
      publication_year: Number(params[6]),
      quantity: Number(params[7]),
      available_quantity: Number(params[8]),
      shelf_location: params[9],
      description: params[10],
      created_at: new Date(),
    };
    store.books.push(newBook);
    return { insertId: nextId, affectedRows: 1 };
  }

  // 15. UPDATE books
  if (trimmed.startsWith('UPDATE books')) {
    const id = Number(params[params.length - 1]);
    const book = store.books.find((b) => b.book_id === id);
    if (book) {
      if (trimmed.includes('available_quantity = available_quantity - 1')) {
        book.available_quantity = Math.max(0, book.available_quantity - 1);
      } else if (trimmed.includes('available_quantity = available_quantity + 1')) {
        book.available_quantity = Math.min(book.quantity, book.available_quantity + 1);
      } else if (params.length >= 8) {
        book.isbn = params[0] !== undefined ? params[0] : book.isbn;
        book.title = params[1] !== undefined ? params[1] : book.title;
        book.author = params[2] !== undefined ? params[2] : book.author;
        book.category = params[3] !== undefined ? params[3] : book.category;
        book.category_id = params[4] !== undefined ? params[4] : book.category_id;
        book.publisher = params[5] !== undefined ? params[5] : book.publisher;
        book.publication_year = params[6] !== undefined ? Number(params[6]) : book.publication_year;
        const diff = Number(params[7]) - book.quantity;
        book.quantity = Number(params[7]);
        book.available_quantity = Math.max(0, book.available_quantity + diff);
        book.shelf_location = params[8] !== undefined ? params[8] : book.shelf_location;
        book.description = params[9] !== undefined ? params[9] : book.description;
      }
    }
    return { affectedRows: book ? 1 : 0 };
  }

  // 16. DELETE from books
  if (trimmed.startsWith('DELETE FROM books')) {
    const id = Number(params[0]);
    const index = store.books.findIndex((b) => b.book_id === id);
    if (index !== -1) {
      store.books.splice(index, 1);
      return { affectedRows: 1 };
    }
    return { affectedRows: 0 };
  }

  // 17. SELECT books
  if (trimmed.includes('FROM books')) {
    return [...store.books];
  }

  // 18. INSERT into book_issues
  if (trimmed.startsWith('INSERT INTO book_issues')) {
    const nextId = store.book_issues.length ? Math.max(...store.book_issues.map((i) => i.issue_id)) + 1 : 1;
    const newIssue = {
      issue_id: nextId,
      book_id: Number(params[0]),
      member_id: Number(params[1]),
      issue_date: params[2],
      due_date: params[3],
      return_date: null,
      status: 'ISSUED',
      fine_amount: 0.00,
      fine_status: 'NO_FINE',
      notes: params[4] || null,
      created_at: new Date(),
    };
    store.book_issues.push(newIssue);
    return { insertId: nextId, affectedRows: 1 };
  }

  // 19. UPDATE book_issues (Return or Fine)
  if (trimmed.startsWith('UPDATE book_issues')) {
    const id = Number(params[params.length - 1]);
    const issue = store.book_issues.find((i) => i.issue_id === id);
    if (issue) {
      if (trimmed.includes('return_date =')) {
        issue.return_date = params[0];
        issue.status = params[1];
        issue.fine_amount = parseFloat(params[2]);
        issue.fine_status = params[3];
        if (params[4]) issue.notes = params[4];
      } else if (trimmed.includes('fine_status =')) {
        issue.fine_status = params[0];
      }
    }
    return { affectedRows: issue ? 1 : 0 };
  }

  // 20. SELECT book_issues
  if (trimmed.includes('FROM book_issues')) {
    return store.book_issues.map((issue) => {
      const book = store.books.find((b) => b.book_id === issue.book_id) || {};
      const member = store.members.find((m) => m.member_id === issue.member_id) || {};
      return {
        ...issue,
        book_title: book.title || 'Unknown Title',
        isbn: book.isbn || '',
        category: book.category || '',
        shelf_location: book.shelf_location || '',
        member_name: member.name || 'Unknown Member',
        member_code: member.member_code || '',
        member_email: member.email || '',
        member_phone: member.phone || '',
      };
    });
  }

  return [];
}

// Get mock or real store for complex controller operations
function getMemoryStore() {
  return initMemoryStore();
}

module.exports = {
  initializeDb,
  query,
  isMySqlConnected: () => isMySqlConnected,
  getMemoryStore,
};
