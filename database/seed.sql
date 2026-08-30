-- ==========================================================
-- Full-Stack Library Management System Sample Seed Data
-- ==========================================================

USE library_management;

-- Disable Foreign Key checks for clean insertion
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE book_issues;
TRUNCATE TABLE books;
TRUNCATE TABLE members;
TRUNCATE TABLE categories;
TRUNCATE TABLE admins;
SET FOREIGN_KEY_CHECKS = 1;

-- ----------------------------------------------------------
-- 1. Seed Admins
-- Password for all: Admin@123
-- ----------------------------------------------------------
INSERT INTO admins (admin_id, name, email, password) VALUES
(1, 'System Administrator', 'admin@library.com', '$2a$10$dqtMUJ2Er4AbZ9Lm7gjaPe6YOn5Cod4roWbZS333.QKCaXF0aXXo2'),
(2, 'Eleanor Vance (Head Librarian)', 'eleanor.vance@library.com', '$2a$10$dqtMUJ2Er4AbZ9Lm7gjaPe6YOn5Cod4roWbZS333.QKCaXF0aXXo2');

-- ----------------------------------------------------------
-- 2. Seed Categories
-- ----------------------------------------------------------
INSERT INTO categories (category_id, category_name, description) VALUES
(1, 'Computer Science & AI', 'Software architecture, algorithms, cloud computing, and machine learning.'),
(2, 'Literature & Classics', 'Masterpieces of world literature, drama, poetry, and classical narratives.'),
(3, 'Physics & Astronomy', 'Theoretical astrophysics, quantum mechanics, and cosmology.'),
(4, 'Psychology & Behavioral Science', 'Cognitive psychology, behavioral economics, and human neurobiology.'),
(5, 'Business & Economics', 'Strategic management, financial markets, leadership, and startup growth.'),
(6, 'Mathematics & Statistics', 'Calculus, linear algebra, discrete math, and probability theories.'),
(7, 'History & Civilizations', 'Ancient through contemporary world history, cultural studies, and political eras.'),
(8, 'Art, Architecture & Design', 'Visual arts, user experience design, typography, and architectural aesthetics.'),
(9, 'Fiction & Fantasy', 'Epic fantasy, speculative science fiction, and modern speculative prose.'),
(10, 'Philosophy & Ethics', 'Epistemology, moral philosophy, existentialism, and logic.');

-- ----------------------------------------------------------
-- 3. Seed Members (20+ Realistic Members)
-- Password for all: Member@123
-- ----------------------------------------------------------
INSERT INTO members (member_id, member_code, name, email, phone, address, date_of_birth, registration_date, status, password) VALUES
(1, 'LIB-2024-001', 'Aarav Sharma', 'aarav.sharma@example.com', '+91 98765 43210', '124 Green Park Avenue, New Delhi', '1998-04-12', '2024-01-15', 'ACTIVE', '$2a$10$nkX/3p.nYC6mfVtApH4pZOpvxnap6vVkkaUYm7szQhOFNrDRIhPaO'),
(2, 'LIB-2024-002', 'Priya Iyer', 'priya.iyer@example.com', '+91 98450 11223', '45 Indiranagar 100ft Road, Bengaluru', '1995-11-23', '2024-01-18', 'ACTIVE', '$2a$10$nkX/3p.nYC6mfVtApH4pZOpvxnap6vVkkaUYm7szQhOFNrDRIhPaO'),
(3, 'LIB-2024-003', 'Rohan Deshmukh', 'rohan.deshmukh@example.com', '+91 97654 88990', '78 FC Road, Shivajinagar, Pune', '2000-08-05', '2024-01-20', 'ACTIVE', '$2a$10$nkX/3p.nYC6mfVtApH4pZOpvxnap6vVkkaUYm7szQhOFNrDRIhPaO'),
(4, 'LIB-2024-004', 'Ananya Chatterjee', 'ananya.chatterjee@example.com', '+91 98300 45678', '19 Ballygunge Circular Rd, Kolkata', '1997-02-14', '2024-02-01', 'ACTIVE', '$2a$10$nkX/3p.nYC6mfVtApH4pZOpvxnap6vVkkaUYm7szQhOFNrDRIhPaO'),
(5, 'LIB-2024-005', 'Vikramaditya Rao', 'vikram.rao@example.com', '+91 94440 33221', '88 Anna Nagar West, Chennai', '1992-06-30', '2024-02-05', 'ACTIVE', '$2a$10$nkX/3p.nYC6mfVtApH4pZOpvxnap6vVkkaUYm7szQhOFNrDRIhPaO'),
(6, 'LIB-2024-006', 'Sneha Kulkarni', 'sneha.kulkarni@example.com', '+91 98220 77665', '12 Senapati Bapat Marg, Dadar, Mumbai', '1999-09-18', '2024-02-10', 'ACTIVE', '$2a$10$nkX/3p.nYC6mfVtApH4pZOpvxnap6vVkkaUYm7szQhOFNrDRIhPaO'),
(7, 'LIB-2024-007', 'Kabir Mehta', 'kabir.mehta@example.com', '+91 98111 22334', '56 Vasant Vihar Sector 4, New Delhi', '1994-12-03', '2024-02-15', 'ACTIVE', '$2a$10$nkX/3p.nYC6mfVtApH4pZOpvxnap6vVkkaUYm7szQhOFNrDRIhPaO'),
(8, 'LIB-2024-008', 'Devika Menon', 'devika.menon@example.com', '+91 94950 88776', '34 Panampilly Nagar, Kochi', '2001-03-27', '2024-02-20', 'ACTIVE', '$2a$10$nkX/3p.nYC6mfVtApH4pZOpvxnap6vVkkaUYm7szQhOFNrDRIhPaO'),
(9, 'LIB-2024-009', 'Aditya Verma', 'aditya.verma@example.com', '+91 97170 65432', '204 Gomti Nagar Extension, Lucknow', '1996-07-19', '2024-03-01', 'ACTIVE', '$2a$10$nkX/3p.nYC6mfVtApH4pZOpvxnap6vVkkaUYm7szQhOFNrDRIhPaO'),
(10, 'LIB-2024-010', 'Tanvi Sengupta', 'tanvi.sengupta@example.com', '+91 98311 99887', '67 Salt Lake Sector II, Kolkata', '1998-10-10', '2024-03-05', 'ACTIVE', '$2a$10$nkX/3p.nYC6mfVtApH4pZOpvxnap6vVkkaUYm7szQhOFNrDRIhPaO'),
(11, 'LIB-2024-011', 'Arjun Kapoor', 'arjun.kapoor@example.com', '+91 99887 66554', '89 Sector 17, Chandigarh', '1993-01-25', '2024-03-12', 'ACTIVE', '$2a$10$nkX/3p.nYC6mfVtApH4pZOpvxnap6vVkkaUYm7szQhOFNrDRIhPaO'),
(12, 'LIB-2024-012', 'Meera Nambiar', 'meera.nambiar@example.com', '+91 94471 22334', '15 Vellayambalam, Thiruvananthapuram', '1997-05-16', '2024-03-18', 'ACTIVE', '$2a$10$nkX/3p.nYC6mfVtApH4pZOpvxnap6vVkkaUYm7szQhOFNrDRIhPaO'),
(13, 'LIB-2024-013', 'Zaid Sheikh', 'zaid.sheikh@example.com', '+91 98200 11447', '44 Bandra West, Mumbai', '2000-11-08', '2024-03-25', 'ACTIVE', '$2a$10$nkX/3p.nYC6mfVtApH4pZOpvxnap6vVkkaUYm7szQhOFNrDRIhPaO'),
(14, 'LIB-2024-014', 'Ritu Agarwal', 'ritu.agarwal@example.com', '+91 94140 55667', '73 C-Scheme, Ashok Nagar, Jaipur', '1995-04-02', '2024-04-02', 'ACTIVE', '$2a$10$nkX/3p.nYC6mfVtApH4pZOpvxnap6vVkkaUYm7szQhOFNrDRIhPaO'),
(15, 'LIB-2024-015', 'Nikhil Joshi', 'nikhil.joshi@example.com', '+91 98790 33445', '18 Navrangpura, Ahmedabad', '1998-08-22', '2024-04-10', 'ACTIVE', '$2a$10$nkX/3p.nYC6mfVtApH4pZOpvxnap6vVkkaUYm7szQhOFNrDRIhPaO'),
(16, 'LIB-2024-016', 'Kavya Reddy', 'kavya.reddy@example.com', '+91 98490 88221', '90 Jubilee Hills Road No. 36, Hyderabad', '1999-12-14', '2024-04-15', 'ACTIVE', '$2a$10$nkX/3p.nYC6mfVtApH4pZOpvxnap6vVkkaUYm7szQhOFNrDRIhPaO'),
(17, 'LIB-2024-017', 'Gaurav Bhatia', 'gaurav.bhatia@example.com', '+91 98180 77332', '31 Golf Links, New Delhi', '1991-03-09', '2024-04-20', 'ACTIVE', '$2a$10$nkX/3p.nYC6mfVtApH4pZOpvxnap6vVkkaUYm7szQhOFNrDRIhPaO'),
(18, 'LIB-2024-018', 'Ishita Paul', 'ishita.paul@example.com', '+91 98360 44112', '52 New Alipore Block G, Kolkata', '2002-07-04', '2024-05-01', 'ACTIVE', '$2a$10$nkX/3p.nYC6mfVtApH4pZOpvxnap6vVkkaUYm7szQhOFNrDRIhPaO'),
(19, 'LIB-2024-019', 'Farhan Qureshi', 'farhan.qureshi@example.com', '+91 97240 66889', '29 Alkapuri, Vadodara', '1996-09-29', '2024-05-08', 'INACTIVE', '$2a$10$nkX/3p.nYC6mfVtApH4pZOpvxnap6vVkkaUYm7szQhOFNrDRIhPaO'),
(20, 'LIB-2024-020', 'Divya Nair', 'divya.nair@example.com', '+91 94460 99331', '102 Kadavanthra Junction, Kochi', '1994-05-18', '2024-05-15', 'ACTIVE', '$2a$10$nkX/3p.nYC6mfVtApH4pZOpvxnap6vVkkaUYm7szQhOFNrDRIhPaO'),
(21, 'LIB-2024-021', 'Manish Pandey', 'manish.pandey@example.com', '+91 98260 55112', '64 Arera Colony, Bhopal', '1993-10-31', '2024-06-01', 'ACTIVE', '$2a$10$nkX/3p.nYC6mfVtApH4pZOpvxnap6vVkkaUYm7szQhOFNrDRIhPaO'),
(22, 'LIB-2024-022', 'Swati Saxena', 'swati.saxena@example.com', '+91 98970 44223', '81 Civil Lines, Bareilly', '2001-01-19', '2024-06-10', 'ACTIVE', '$2a$10$nkX/3p.nYC6mfVtApH4pZOpvxnap6vVkkaUYm7szQhOFNrDRIhPaO');

-- ----------------------------------------------------------
-- 4. Seed Books (55 Realistic Books across 10 Categories)
-- ----------------------------------------------------------
INSERT INTO books (book_id, isbn, title, author, category, category_id, publisher, publication_year, quantity, available_quantity, shelf_location, description) VALUES
-- Computer Science & AI
(1, '978-0132350884', 'Clean Code: A Handbook of Agile Software Craftsmanship', 'Robert C. Martin', 'Computer Science & AI', 1, 'Prentice Hall', 2008, 5, 3, 'CS-A1-01', 'Even bad code can function. But if code isn\'t clean, it can bring a development organization to its knees.'),
(2, '978-0201633610', 'Design Patterns: Elements of Reusable Object-Oriented Software', 'Erich Gamma, Richard Helm, Ralph Johnson, John Vlissides', 'Computer Science & AI', 1, 'Addison-Wesley', 1994, 4, 3, 'CS-A1-02', 'Captures a wealth of experience about the design of object-oriented software by four top-notch designers.'),
(3, '978-0262033848', 'Introduction to Algorithms (4th Edition)', 'Thomas H. Cormen, Charles E. Leiserson, Ronald L. Rivest, Clifford Stein', 'Computer Science & AI', 1, 'MIT Press', 2022, 6, 4, 'CS-A1-03', 'Comprehensive textbook covering a broad range of modern algorithms in depth, yet making their design accessible.'),
(4, '978-1491950296', 'Designing Data-Intensive Applications', 'Martin Kleppmann', 'Computer Science & AI', 1, 'O\'Reilly Media', 2017, 5, 2, 'CS-A1-04', 'The definitive guide to the architecture, internals, and principles of data processing systems and storage.'),
(5, '978-0262035613', 'Deep Learning', 'Ian Goodfellow, Yoshua Bengio, Aaron Courville', 'Computer Science & AI', 1, 'MIT Press', 2016, 3, 2, 'CS-A1-05', 'An essential theoretical and practical introduction to neural networks and deep learning techniques.'),
(6, '978-1492041139', 'Fluent Python: Clear, Concise, and Effective Programming', 'Luciano Ramalho', 'Computer Science & AI', 1, 'O\'Reilly Media', 2021, 4, 4, 'CS-A1-06', 'Hands-on guide teaching how to write effective, idiomatic Python code by leveraging its best features.'),
(7, '978-0134685991', 'Effective Java (3rd Edition)', 'Joshua Bloch', 'Computer Science & AI', 1, 'Addison-Wesley', 2018, 4, 3, 'CS-A1-07', 'Essential best-practices guide for the Java platform written by former Sun Microsystems chief architect.'),

-- Literature & Classics
(8, '978-0141439518', 'Pride and Prejudice', 'Jane Austen', 'Literature & Classics', 2, 'Penguin Classics', 1813, 5, 4, 'LIT-B2-01', 'Romantic masterpiece depicting the lively clashes between Elizabeth Bennet and the enigmatic Fitzwilliam Darcy.'),
(9, '978-0451524935', '1984', 'George Orwell', 'Literature & Classics', 2, 'Signet Classic', 1949, 6, 3, 'LIT-B2-02', 'Dystopian classic exploring totalitarian surveillance, thought control, and the erosion of individual truth.'),
(10, '978-0743273565', 'The Great Gatsby', 'F. Scott Fitzgerald', 'Literature & Classics', 2, 'Scribner', 1925, 5, 5, 'LIT-B2-03', 'Tragic exploration of wealth, obsession, and the elusive American Dream in the Roaring Twenties.'),
(11, '978-0140449136', 'Crime and Punishment', 'Fyodor Dostoevsky', 'Literature & Classics', 2, 'Penguin Classics', 1866, 4, 3, 'LIT-B2-04', 'Profound psychological examination of guilt, morality, and redemption through the story of Rodion Raskolnikov.'),
(12, '978-0061120084', 'To Kill a Mockingbird', 'Harper Lee', 'Literature & Classics', 2, 'Harper Perennial', 1960, 5, 4, 'LIT-B2-05', 'Pulitzer Prize-winning tale of justice, prejudice, and empathy in the American South as seen through young Scout.'),
(13, '978-0140449242', 'War and Peace', 'Leo Tolstoy', 'Literature & Classics', 2, 'Penguin Classics', 1869, 3, 2, 'LIT-B2-06', 'Monumental epic chronicling Russian society and aristocratic families amidst the Napoleonic invasion.'),

-- Physics & Astronomy
(14, '978-0553380163', 'A Brief History of Time', 'Stephen Hawking', 'Physics & Astronomy', 3, 'Bantam Books', 1988, 5, 4, 'SCI-P1-01', 'Iconic landmark exploration of cosmology, black holes, time travel, and the origins of the universe.'),
(15, '978-0393609394', 'Astrophysics for People in a Hurry', 'Neil deGrasse Tyson', 'Physics & Astronomy', 3, 'W. W. Norton & Company', 2017, 6, 5, 'SCI-P1-02', 'Bite-sized, engaging guide to the wonders of the cosmos, quantum gravity, and exoplanets.'),
(16, '978-0465024933', 'The Character of Physical Law', 'Richard P. Feynman', 'Physics & Astronomy', 3, 'MIT Press', 1965, 4, 3, 'SCI-P1-03', 'Renowned Messenger Lectures on gravity, symmetry, quantum behavior, and the scientific method.'),
(17, '978-0143114949', 'Cosmos', 'Carl Sagan', 'Physics & Astronomy', 3, 'Ballantine Books', 1980, 5, 4, 'SCI-P1-04', 'Magnificent voyage across 15 billion years of cosmic evolution, tracing humanity\'s quest for understanding.'),
(18, '978-0307278821', 'The Elegant Universe', 'Brian Greene', 'Physics & Astronomy', 3, 'Vintage Books', 2000, 4, 3, 'SCI-P1-05', 'Comprehensive introduction to superstring theory, hidden spatial dimensions, and the ultimate unified field.'),

-- Psychology & Behavioral Science
(19, '978-0374533557', 'Thinking, Fast and Slow', 'Daniel Kahneman', 'Psychology & Behavioral Science', 4, 'Farrar, Straus and Giroux', 2011, 6, 4, 'PSY-C3-01', 'Groundbreaking tour of human cognitive biases, heuristics, and the two systems governing human decision making.'),
(20, '978-1501111105', 'Atomic Habits', 'James Clear', 'Psychology & Behavioral Science', 4, 'Avery', 2018, 8, 4, 'PSY-C3-02', 'Proven framework for tiny daily behavioral improvements that compound into remarkable life transformations.'),
(21, '978-0812988406', 'Quiet: The Power of Introverts in a World That Can\'t Stop Talking', 'Susan Cain', 'Psychology & Behavioral Science', 4, 'Crown Publishing', 2012, 4, 3, 'PSY-C3-03', 'Illuminating research into introversion, temperament, and the undervalued strengths of quiet leaders.'),
(22, '978-0062457714', 'The Subtle Art of Not Giving a F*ck', 'Mark Manson', 'Psychology & Behavioral Science', 4, 'HarperOne', 2016, 5, 5, 'PSY-C3-04', 'Counter-intuitive self-help philosophy focused on radical honesty, acceptance of limitations, and choosing meaningful struggles.'),
(23, '978-0062316097', 'Sapiens: A Brief History of Humankind', 'Yuval Noah Harari', 'Psychology & Behavioral Science', 4, 'Harper', 2014, 7, 5, 'PSY-C3-05', 'Audacious interdisciplinary journey spanning the cognitive, agricultural, and scientific revolutions.'),

-- Business & Economics
(24, '978-1591846444', 'Zero to One: Notes on Startups, or How to Build the Future', 'Peter Thiel, Blake Masters', 'Business & Economics', 5, 'Crown Business', 2014, 5, 4, 'BUS-D4-01', 'Visionary philosophical principles on monopoly creation, breakthrough innovation, and tech venture formation.'),
(25, '978-0060555665', 'The Intelligent Investor', 'Benjamin Graham', 'Business & Economics', 5, 'Harper Business', 1949, 4, 3, 'BUS-D4-02', 'The timeless bible of value investing, risk containment, and psychological discipline for financial markets.'),
(26, '978-0307887894', 'The Lean Startup', 'Eric Ries', 'Business & Economics', 5, 'Currency', 2011, 5, 3, 'BUS-D4-03', 'Systematic methodology of build-measure-learn feedback loops and validated learning for entrepreneurial ventures.'),
(27, '978-0062407801', 'Principles: Life and Work', 'Ray Dalio', 'Business & Economics', 5, 'Simon & Schuster', 2017, 4, 4, 'BUS-D4-04', 'Radical truth and radical transparency principles developed over decades at Bridgewater Associates.'),
(28, '978-0671708634', 'The 7 Habits of Highly Effective People', 'Stephen R. Covey', 'Business & Economics', 5, 'Free Press', 1989, 5, 4, 'BUS-D4-05', 'Holistic, principle-centered approach for solving personal and professional dilemmas through habit mastery.'),

-- Mathematics & Statistics
(29, '978-0062731029', 'The Joy of x: A Guided Tour of Math', 'Steven Strogatz', 'Mathematics & Statistics', 6, 'Eamon Dolan/Mariner', 2012, 4, 3, 'MTH-M1-01', 'Delightful, approachable exploration of mathematical ideas from high school algebra through infinity.'),
(30, '978-0486663487', 'What Is Mathematics?', 'Richard Courant, Herbert Robbins', 'Mathematics & Statistics', 6, 'Oxford University Press', 1996, 3, 2, 'MTH-M1-02', 'Timeless exposition covering number theory, calculus, topology, and axiomatic structures.'),
(31, '978-0143120568', 'Naked Statistics: Stripping the Dread from the Data', 'Charles Wheelan', 'Mathematics & Statistics', 6, 'W. W. Norton & Company', 2013, 4, 4, 'MTH-M1-03', 'Lively, intuitive guide clarifying regression analysis, central limit theorem, and statistical inference.'),
(32, '978-0387953854', 'Linear Algebra Done Right', 'Sheldon Axler', 'Mathematics & Statistics', 6, 'Springer', 2015, 3, 3, 'MTH-M1-04', 'Pedagogically pure, determinant-free approach to finite-dimensional vector spaces and linear operators.'),

-- History & Civilizations
(33, '978-0393317558', 'Guns, Germs, and Steel', 'Jared Diamond', 'History & Civilizations', 7, 'W. W. Norton & Company', 1997, 4, 3, 'HIS-H2-01', 'Pulitzer Prize-winning geographical analysis explaining disparities in development across human societies.'),
(34, '978-0140275230', 'The Penguin History of the World', 'J.M. Roberts, Odd Arne Westad', 'History & Civilizations', 7, 'Penguin Books', 2013, 3, 2, 'HIS-H2-02', 'Comprehensive global historical narrative tracking civilizations from prehistoric migrations to modern eras.'),
(35, '978-0143107408', 'India After Gandhi: The History of the World\'s Largest Democracy', 'Ramachandra Guha', 'History & Civilizations', 7, 'HarperCollins', 2007, 5, 4, 'HIS-H2-03', 'Masterful chronicle of modern India from the aftermath of independence through decades of democratic evolution.'),
(36, '978-1400078776', 'The Silk Roads: A New History of the World', 'Peter Frankopan', 'History & Civilizations', 7, 'Vintage Books', 2015, 4, 3, 'HIS-H2-04', 'Re-centering global history along the ancient trade arteries of Central Asia that connected East and West.'),

-- Art, Architecture & Design
(37, '978-0465050659', 'The Design of Everyday Things', 'Don Norman', 'Art, Architecture & Design', 8, 'Basic Books', 2013, 5, 4, 'ART-E5-01', 'Foundational usability manifesto revealing affordances, signifiers, and mental models of intuitive human-centered product design.'),
(38, '978-0961392178', 'The Visual Display of Quantitative Information', 'Edward R. Tufte', 'Art, Architecture & Design', 8, 'Graphics Press', 2001, 3, 2, 'ART-E5-02', 'Classic manual on graphical clarity, data-ink ratio, and high-density information graphics design.'),
(39, '978-0262529372', 'Universal Principles of Design', 'William Lidwell, Kritina Holden, Jill Butler', 'Art, Architecture & Design', 8, 'Rockport Publishers', 2010, 4, 3, 'ART-E5-03', 'Comprehensive cross-disciplinary reference guide illustrating 125 key design laws and psychological patterns.'),
(40, '978-0714832470', 'The Story of Art', 'E.H. Gombrich', 'Art, Architecture & Design', 8, 'Phaidon Press', 1995, 3, 3, 'ART-E5-04', 'The most famous and widely acclaimed introductory art history survey ever published.'),

-- Fiction & Fantasy
(41, '978-0547928227', 'The Hobbit', 'J.R.R. Tolkien', 'Fiction & Fantasy', 9, 'Mariner Books', 1937, 6, 4, 'FIC-F1-01', 'Enchanting classic fantasy adventure following Bilbo Baggins into the Misty Mountains and the dragon\'s lair.'),
(42, '978-0553103540', 'A Game of Thrones', 'George R.R. Martin', 'Fiction & Fantasy', 9, 'Bantam Spectra', 1996, 6, 3, 'FIC-F1-02', 'Epic medieval fantasy saga filled with political intrigue, house rivalries, and ancient mysteries across Westeros.'),
(43, '978-0441172719', 'Dune', 'Frank Herbert', 'Fiction & Fantasy', 9, 'Ace Books', 1965, 5, 3, 'FIC-F1-03', 'Monumental science fiction epic set on the desert planet Arrakis, weaving ecology, politics, and messianic prophecy.'),
(44, '978-0547928210', 'The Fellowship of the Ring', 'J.R.R. Tolkien', 'Fiction & Fantasy', 9, 'Mariner Books', 1954, 5, 4, 'FIC-F1-04', 'First chapter of the seminal Lord of the Rings trilogy depicting the perilous quest to destroy the One Ring.'),
(45, '978-0765326355', 'The Way of Kings', 'Brandon Sanderson', 'Fiction & Fantasy', 9, 'Tor Books', 2010, 4, 2, 'FIC-F1-05', 'High fantasy epic set on the tempest-shattered world of Roshar, opening The Stormlight Archive.'),
(46, '978-0345391803', 'The Hitchhiker\'s Guide to the Galaxy', 'Douglas Adams', 'Fiction & Fantasy', 9, 'Del Rey', 1979, 5, 5, 'FIC-F1-06', 'Hilarious intergalactic satirical comedy exploring the ultimate question of life, the universe, and everything.'),

-- Philosophy & Ethics
(47, '978-0140449495', 'Meditations', 'Marcus Aurelius', 'Philosophy & Ethics', 10, 'Penguin Classics', 180, 6, 4, 'PHI-P2-01', 'Private spiritual journal of the Roman Emperor presenting timeless Stoic wisdom on virtue, duty, and tranquility.'),
(48, '978-0140449143', 'The Republic', 'Plato', 'Philosophy & Ethics', 10, 'Penguin Classics', -375, 4, 3, 'PHI-P2-02', 'Seminal Socratic dialogue exploring justice, the ideal city-state, the nature of philosopher kings, and the cave allegory.'),
(49, '978-0140441185', 'Beyond Good and Evil', 'Friedrich Nietzsche', 'Philosophy & Ethics', 10, 'Penguin Classics', 1886, 4, 4, 'PHI-P2-03', 'Provocative philosophical critique of traditional dogmatic moralities and introduction of the will to power.'),
(50, '978-0872203495', 'Nicomachean Ethics', 'Aristotle', 'Philosophy & Ethics', 10, 'Hackett Publishing', -350, 4, 3, 'PHI-P2-04', 'Foundational treatise on eudaimonia (human flourishing), golden mean virtues, and character formation.'),
(51, '978-0679720201', 'The Myth of Sisyphus', 'Albert Camus', 'Philosophy & Ethics', 10, 'Vintage International', 1942, 4, 4, 'PHI-P2-05', 'Influential existential essay confronting the absurd and arguing for courage, dignity, and defiance in life.'),

-- Additional Popular Volumes
(52, '978-0321125217', 'Domain-Driven Design: Tackling Complexity in the Heart of Software', 'Eric Evans', 'Computer Science & AI', 1, 'Addison-Wesley', 2003, 3, 2, 'CS-A1-08', 'The canonical text on domain modeling, ubiquitous language, and bounded contexts for enterprise software.'),
(53, '978-0131103627', 'The C Programming Language (2nd Edition)', 'Brian W. Kernighan, Dennis M. Ritchie', 'Computer Science & AI', 1, 'Prentice Hall', 1988, 4, 3, 'CS-A1-09', 'The definitive authority on C programming authored by its original creators.'),
(54, '978-1449331818', 'Learning JavaScript Design Patterns', 'Addy Osmani', 'Computer Science & AI', 1, 'O\'Reilly Media', 2012, 4, 3, 'CS-A1-10', 'Comprehensive guide to applying classical and modern design patterns to JavaScript applications.'),
(55, '978-0593157824', 'Klara and the Sun', 'Kazuo Ishiguro', 'Literature & Classics', 2, 'Knopf', 2021, 4, 4, 'LIT-B2-07', 'Nobel laureate\'s tender novel exploring artificial intimacy, human love, and morality through an Artificial Friend.');

-- ----------------------------------------------------------
-- 5. Seed Book Issues (Transactions with realistic active, returned, and overdue records)
-- ----------------------------------------------------------
INSERT INTO book_issues (issue_id, book_id, member_id, issue_date, due_date, return_date, status, fine_amount, fine_status, notes) VALUES
-- Returned on time (Fine = 0)
(1, 1, 1, '2024-07-01', '2024-07-15', '2024-07-12', 'RETURNED', 0.00, 'NO_FINE', 'Returned in mint condition before due date.'),
(2, 8, 2, '2024-07-05', '2024-07-19', '2024-07-18', 'RETURNED', 0.00, 'NO_FINE', 'Returned smoothly on time.'),
(3, 14, 3, '2024-07-10', '2024-07-24', '2024-07-24', 'RETURNED', 0.00, 'NO_FINE', 'Returned on exact due date.'),
(4, 19, 4, '2024-07-15', '2024-07-29', '2024-07-28', 'RETURNED', 0.00, 'NO_FINE', 'Returned on time.'),

-- Returned Overdue with paid fine (3 days late -> ₹15 fine)
(5, 24, 5, '2024-07-01', '2024-07-15', '2024-07-18', 'RETURNED', 15.00, 'PAID', 'Returned 3 days late. Overdue fine of ₹15 paid via cash.'),
(6, 41, 6, '2024-07-02', '2024-07-16', '2024-07-20', 'RETURNED', 20.00, 'PAID', 'Returned 4 days late. Fine of ₹20 collected.'),

-- Currently Active Issues (Not overdue yet)
(7, 2, 1, '2026-08-20', '2026-09-03', NULL, 'ISSUED', 0.00, 'NO_FINE', 'Active loan, due in early September.'),
(8, 3, 2, '2026-08-22', '2026-09-05', NULL, 'ISSUED', 0.00, 'NO_FINE', 'Standard 14-day loan.'),
(9, 4, 3, '2026-08-25', '2026-09-08', NULL, 'ISSUED', 0.00, 'NO_FINE', 'Active loan.'),
(10, 9, 7, '2026-08-26', '2026-09-09', NULL, 'ISSUED', 0.00, 'NO_FINE', 'Active loan.'),
(11, 20, 8, '2026-08-27', '2026-09-10', NULL, 'ISSUED', 0.00, 'NO_FINE', 'Active loan.'),
(12, 42, 9, '2026-08-28', '2026-09-11', NULL, 'ISSUED', 0.00, 'NO_FINE', 'Active loan.'),
(13, 43, 10, '2026-08-29', '2026-09-12', NULL, 'ISSUED', 0.00, 'NO_FINE', 'Issued today.'),

-- Currently Overdue Issues (Demonstrating fine calculation in real time)
(14, 1, 11, '2026-08-01', '2026-08-15', NULL, 'OVERDUE', 70.00, 'UNPAID', '14 days overdue. Outstanding fine accumulating at ₹5/day.'),
(15, 4, 12, '2026-08-05', '2026-08-19', NULL, 'OVERDUE', 50.00, 'UNPAID', '10 days overdue.'),
(16, 45, 13, '2026-08-08', '2026-08-22', NULL, 'OVERDUE', 35.00, 'UNPAID', '7 days overdue.'),
(17, 52, 14, '2026-08-10', '2026-08-24', NULL, 'OVERDUE', 25.00, 'UNPAID', '5 days overdue.');
