import { CITY_DIST, cityKey, fareFor, rideDay } from '../utils/helpers';

export const STORAGE_KEYS = {
  RIDES: 'CC_EVAL1_RIDES',
  BOOKINGS: 'CC_EVAL1_BOOKINGS',
  CURRENT_USER: 'CC_EVAL1_CURRENT_USER'
};
export const USERS_KEY = 'CC_EVAL2_USERS';
export const REVIEWS_KEY = 'CC_EVAL2_REVIEWS';
export const THEME_KEY = 'CC_EVAL1_THEME';
export const RECUR_KEY = 'CC_EVAL4_RECURRING';
export const FAV_KEY = 'favouriteRides';
export const SAVEDR_KEY = 'savedRides';
export const FIRED_KEY = 'CC_EVAL4_FIRED';
export const NOTIF_KEY = 'CC_EVAL3_NOTIFS';

export const DATA_VERSION = '11';
export const DATA_VERSION_KEY = 'CC_DATA_VERSION';

export const DEPARTMENTS = [
  'Computer Science',
  'Electronics & Communication',
  'Mechanical Engineering',
  'Civil Engineering',
  'Electrical Engineering',
  'Business & Management',
  'Design',
  'Law',
  'Pharmacy',
  'Other'
];
export const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year'];

export const AMENITIES = ['AC On', 'Music Allowed', 'Backpack Space', 'Phone Charging', 'Ladies Only'];
export const CAMPUS = 'Chitkara Rajpura Campus (NH-64)';
export const OFFER_TRIPS = [
  { value: 'morning', label: 'One Way • Morning (city → campus)' },
  { value: 'evening', label: 'One Way • Evening (campus → city)' },
  { value: 'round', label: 'Round Trip (2-Way: morning + evening)' }
];

export const DEFAULT_VEHICLE = { model: 'Hyundai i20', plate: 'CH 01 AB 1234' };
export const CORRIDOR = 'Ambala City ↔ Rajpura';

export const DEMO_PASSENGERS = [
  'Aditya Verma',
  'Kritika Sharma',
  'Rahul Mehra',
  'Sneha Kapoor',
  'Jasmine Kaur',
  'Dev Malhotra',
  'Ananya Bose',
  'Karan Sethi'
];

export const REVIEW_TEXTS = {
  5: 'Great ride, on time and friendly!',
  4: 'Smooth ride, would share again.',
  3: 'Okay ride, a little late.'
};

export const SIDE_GROUPS = [
  {
    title: 'Main Sections',
    items: [
      { icon: 'fa-house', label: 'Home', path: '/' },
      { icon: 'fa-magnifying-glass', label: 'Find a Ride', path: '/find-ride' },
      { icon: 'fa-circle-plus', label: 'Offer a Ride', path: '/offer-ride' },
      { icon: 'fa-gauge-high', label: 'Dashboard', path: '/dashboard' },
      { icon: 'fa-id-card', label: 'Profile', path: '/profile' },
      { icon: 'fa-circle-info', label: 'About CarpoolCampus', path: '/about' }
    ]
  },
  {
    title: 'Explore Website',
    items: [
      { icon: 'fa-list-ol', label: 'How It Works', path: '/', section: 'how-it-works' },
      { icon: 'fa-star', label: 'Features', path: '/', section: 'features' },
      { icon: 'fa-route', label: 'Popular Routes', path: '/', section: 'corridors' },
      { icon: 'fa-comments', label: 'Reviews', path: '/', section: 'reviews-section' },
      { icon: 'fa-circle-question', label: 'FAQ', path: '/', section: 'faq-section' }
    ]
  },
  {
    title: 'Useful Sections',
    items: [
      { icon: 'fa-calculator', label: 'Fare Calculator', path: '/offer-ride', section: 'fare-section' },
      { icon: 'fa-bell', label: 'Notifications', act: 'notif' },
      { icon: 'fa-phone', label: 'Contact & Helpline', section: 'site-footer' }
    ]
  }
];

export const FAQS = [
  {
    q: "How do I verify I'm a Chitkara student?",
    a: 'Sign up and sign in require an official university mailbox ending in @chitkara.edu.in. Accounts created with any other email domain are rejected, keeping the network limited to verified Chitkara students.'
  },
  {
    q: 'Can I offer my own ride?',
    a: 'Yes. Head to Offer Ride, add your route, timing, vehicle model and plate, seats and price per seat, and your listing appears on Find Ride for other students to book. You can edit it or cancel it anytime from Dashboard → Offered Rides, and you can repeat it on a schedule.'
  },
  {
    q: 'How is the fare per seat decided?',
    a: 'Drivers set their own price per seat when they publish a ride. The Fare Calculator on the Offer Ride page (tap its ⓘ icon) shows exactly how a fair price is worked out from distance, fuel and the number of people sharing.'
  },
  {
    q: 'What is the difference between Favourite and Saved rides?',
    a: 'Tap the heart on a ride to add it to Favourite Rides, which you can review and remove in Dashboard → Favourite Rides. Tap the bookmark to save it, then switch on the Saved Rides filter on Find a Ride to see only those. The two lists are independent.'
  },
  {
    q: 'Can I cancel a booking?',
    a: 'Yes. Open Dashboard → My Bookings and tap Cancel Seat. The seat is returned to the listing immediately so another student can book it, and the booking stays in your ride history as Cancelled.'
  },
  {
    q: "Why can't I see the driver's phone number before booking?",
    a: 'This is the Privacy Phone Shield. Contact details stay hidden on Find Ride and only unlock inside your Dashboard once you have booked the seat, so numbers are never exposed to browsing users.'
  }
];

const R = (id, driver, origin, dest, time, vehicle, model, cap, seats, rating, amen, phone, session, dayOffset, trip, returnTime) => {
  const city = cityKey(session === 'evening' ? dest : origin);
  const price = fareFor(CITY_DIST[city] || 30, vehicle, cap, trip === 'round' ? 'round' : 'one').perSeat;
  return {
    id,
    driver,
    origin,
    dest,
    time,
    returnTime: returnTime || '',
    date: rideDay(dayOffset),
    vehicle,
    model,
    price,
    cap,
    seats: seats === 0 ? 0 : cap,
    rating,
    amen,
    phone,
    session,
    trip: trip === 'round' ? 'round' : 'oneway',
    status: 'active'
  };
};

export const INITIAL_RIDES = [
  /* ---- ONE-WAY MORNING (17) ---- */
  R('cp-14', 'Tarandeep Kaur', 'Ambala City', 'Chitkara Rajpura Campus (NH-64)', '07:20 AM', 'Car', 'Honda City', 3, 3, 4.9, ['AC On', 'Ladies Only', 'Backpack Space'], '+91 98129 55087', 'morning', 1, 'oneway', ''),
  R('cp-05', 'Gurpreet Singh', 'Ambala Cantt', 'Chitkara Rajpura Campus (NH-64)', '07:25 AM', 'Car', 'Maruti Swift', 2, 2, 4.6, ['AC On', 'Non-Smoking'], '+91 98765 22110', 'morning', 2, 'oneway', ''),
  R('cp-04', 'Harpreet Singh', 'Patiala Bus Stand', 'Chitkara Le Corbusier', '07:30 AM', 'Bike', 'Royal Enfield', 1, 1, 4.7, ['Helmet Provided', 'Music Allowed'], '+91 99881 22334', 'morning', 1, 'oneway', ''),
  R('cp-13', 'Ritika Sood', 'Patiala Leela Bhawan', 'Chitkara Picasso Block', '07:35 AM', 'Car', 'Maruti Ertiga', 4, 4, 4.8, ['AC On', 'Ladies Only', 'Phone Charging'], '+91 98142 63057', 'morning', 2, 'oneway', ''),
  R('cp-09', 'Divya Mehta', 'Chandigarh Tribune Chowk', 'Chitkara Main Gate Rajpura', '07:40 AM', 'Car', 'Mahindra XUV700', 4, 4, 4.9, ['AC On', 'Backpack Space', 'Non-Smoking'], '+91 98159 43370', 'morning', 1, 'oneway', ''),
  R('cp-08', 'Mehak Arora', 'Chandigarh Sector 35', 'Chitkara Turing Block (NH-64)', '07:45 AM', 'Car', 'Kia Seltos', 2, 2, 4.9, ['AC On', 'Ladies Only', 'Backpack Space'], '+91 98551 70233', 'morning', 2, 'oneway', ''),
  R('cp-02', 'Amanpreet Singh', 'Chandigarh Sector 43 ISBT', 'Chitkara Main Gate Rajpura', '07:50 AM', 'Car', 'Hyundai i20', 3, 3, 4.9, ['AC On', 'Music Allowed', 'Backpack Space', 'Phone Charging'], '+91 98722 33445', 'morning', 1, 'oneway', ''),
  R('cp-03', 'Aarav Patel', 'Panchkula Sector 5', 'Chitkara Picasso Block', '07:55 AM', 'Car', 'Maruti Baleno', 3, 1, 4.8, ['AC On', 'Backpack Space'], '+91 94170 55667', 'morning', 2, 'oneway', ''),
  R('cp-11', 'Armaan Khanna', 'Panchkula Mansa Devi', 'Chitkara Le Corbusier', '08:00 AM', 'Car', 'Hyundai Grand i10', 3, 3, 4.6, ['AC On', 'Music Allowed'], '+91 99150 28841', 'morning', 1, 'oneway', ''),
  R('cp-16', 'Karanveer Gill', 'Zirakpur VIP Road', 'Chitkara Rajpura Campus (NH-64)', '08:05 AM', 'Car', 'Hyundai Creta', 3, 3, 4.8, ['AC On', 'Music Allowed', 'Backpack Space'], '+91 98150 44120', 'morning', 2, 'oneway', ''),
  R('cp-17', 'Sahil Bansal', 'Zirakpur Peer Muchalla', 'Chitkara Rajpura Campus (NH-64)', '08:10 AM', 'Bike', 'Yamaha R15', 1, 1, 4.5, ['Helmet Provided', 'Phone Charging'], '+91 98143 76602', 'morning', 1, 'oneway', ''),
  R('cp-18', 'Ishaan Malhotra', 'Zirakpur Baltana', 'Chitkara Picasso Block', '08:15 AM', 'Car', 'Maruti Brezza', 3, 0, 4.7, ['AC On', 'Non-Smoking'], '+91 98780 55193', 'morning', 2, 'oneway', ''),
  R('cp-22', 'Harshdeep Brar', 'Mohali Phase 5', 'Chitkara Picasso Block', '08:20 AM', 'Car', 'Maruti Ciaz', 4, 4, 4.7, ['AC On', 'Music Allowed', 'Backpack Space'], '+91 98765 41203', 'morning', 1, 'oneway', ''),
  R('cp-06', 'Nisha Verma', 'Mohali Phase 3B2', 'Chitkara Picasso Block', '08:25 AM', 'Car', 'Maruti Dzire', 3, 3, 4.8, ['AC On', 'Music Allowed', 'Phone Charging'], '+91 98880 62718', 'morning', 2, 'oneway', ''),
  R('cp-01', 'Simran Kaur', 'Mohali Phase 7', 'Chitkara Turing Block (NH-64)', '08:30 AM', 'Car', 'Tata Nexon EV', 2, 2, 5, ['AC On', 'Ladies Only', 'Phone Charging', 'Non-Smoking'], '+91 98140 88221', 'morning', 1, 'oneway', ''),
  R('cp-19', 'Jaspreet Sandhu', 'Rajpura Bus Stand', 'Chitkara Main Gate Rajpura', '08:35 AM', 'Bike', 'Hero Splendor', 1, 1, 4.7, ['Helmet Provided', 'Backpack Space'], '+91 97800 31456', 'morning', 2, 'oneway', ''),
  R('cp-21', 'Palak Gupta', 'Rajpura Railway Station', 'Chitkara Le Corbusier', '08:40 AM', 'Car', 'Tata Tiago', 2, 0, 4.8, ['AC On', 'Ladies Only'], '+91 98884 72260', 'morning', 1, 'oneway', ''),
  /* ---- ONE-WAY EVENING (16) ---- */
  R('cp-24', 'Pranav Chopra', 'Chitkara Main Gate Rajpura', 'Chandigarh Sector 17 Plaza', '04:00 PM', 'Car', 'Skoda Slavia', 4, 4, 4.8, ['AC On', 'Backpack Space', 'Phone Charging'], '+91 98723 90541', 'evening', 2, 'oneway', ''),
  R('cp-25', 'Mansi Bedi', 'Chitkara Le Corbusier', 'Chandigarh Elante Mall', '04:04 PM', 'Car', 'Hyundai Verna', 2, 2, 4.9, ['AC On', 'Ladies Only', 'Non-Smoking'], '+91 98557 31028', 'evening', 1, 'oneway', ''),
  R('cp-07', 'Jasleen Kaur', 'Chitkara Turing Block (NH-64)', 'Mohali Sohana Gurdwara', '04:08 PM', 'Car', 'Honda Amaze', 2, 2, 4.7, ['AC On', 'Ladies Only', 'Non-Smoking'], '+91 98725 40916', 'evening', 2, 'oneway', ''),
  R('cp-23', 'Anjali Thakur', 'Chitkara Turing Block (NH-64)', 'Mohali YPS Chowk', '04:12 PM', 'Car', 'Maruti Ignis', 2, 2, 4.6, ['AC On', 'Phone Charging'], '+91 98154 62817', 'evening', 1, 'oneway', ''),
  R('cp-26', 'Lakshay Kapoor', 'Chitkara Picasso Block', 'Panchkula Sector 11', '04:16 PM', 'Car', 'Tata Altroz', 3, 3, 4.7, ['AC On', 'Music Allowed'], '+91 98881 47260', 'evening', 2, 'oneway', ''),
  R('cp-10', 'Rohit Sharma', 'Chitkara Main Gate Rajpura', 'Panchkula Sector 20', '04:20 PM', 'Car', 'Honda City', 2, 2, 4.7, ['AC On', 'Non-Smoking'], '+91 98728 90514', 'evening', 1, 'oneway', ''),
  R('cp-27', 'Sukhmani Grewal', 'Chitkara Rajpura Campus (NH-64)', 'Panchkula Sector 9 Market', '04:24 PM', 'Car', 'Kia Sonet', 2, 2, 4.8, ['AC On', 'Ladies Only', 'Backpack Space'], '+91 98141 20936', 'evening', 2, 'oneway', ''),
  R('cp-32', 'Sanya Walia', 'Chitkara Turing Block (NH-64)', 'Zirakpur Dhakoli', '04:28 PM', 'Car', 'Maruti Swift', 3, 3, 4.8, ['AC On', 'Ladies Only', 'Backpack Space'], '+91 98724 13597', 'evening', 1, 'oneway', ''),
  R('cp-33', 'Yuvraj Randhawa', 'Chitkara Main Gate Rajpura', 'Zirakpur Singhpura Chowk', '04:32 PM', 'Car', 'Tata Punch', 3, 0, 4.7, ['AC On', 'Music Allowed'], '+91 98559 60274', 'evening', 2, 'oneway', ''),
  R('cp-34', 'Kavya Sethi', 'Chitkara Picasso Block', 'Rajpura Gandhi Chowk', '04:36 PM', 'Car', 'Maruti Alto K10', 2, 2, 4.6, ['AC On', 'Ladies Only'], '+91 98883 52716', 'evening', 1, 'oneway', ''),
  R('cp-12', 'Manvir Dhillon', 'Chitkara Le Corbusier', 'Patiala Bahadurgarh', '04:40 PM', 'Car', 'Toyota Innova', 4, 4, 4.6, ['AC On', 'Music Allowed', 'Backpack Space'], '+91 98780 21349', 'evening', 2, 'oneway', ''),
  R('cp-28', 'Naveen Chauhan', 'Chitkara Main Gate Rajpura', 'Patiala Fountain Chowk', '04:44 PM', 'Bike', 'Bajaj Dominar', 1, 1, 4.6, ['Helmet Provided', 'Backpack Space'], '+91 98726 58413', 'evening', 1, 'oneway', ''),
  R('cp-29', 'Aditi Saxena', 'Chitkara Turing Block (NH-64)', 'Patiala Sheran Wala Gate', '04:48 PM', 'Car', 'Hyundai Aura', 4, 4, 4.7, ['AC On', 'Ladies Only', 'Music Allowed'], '+91 98782 06375', 'evening', 2, 'oneway', ''),
  R('cp-15', 'Vikram Rana', 'Chitkara Turing Block (NH-64)', 'Ambala Shahabad', '04:52 PM', 'Bike', 'Bajaj Pulsar', 1, 1, 4.5, ['Helmet Provided', 'Phone Charging'], '+91 98963 10472', 'evening', 1, 'oneway', ''),
  R('cp-30', 'Gagandeep Toor', 'Chitkara Le Corbusier', 'Ambala Sadar Bazaar', '04:56 PM', 'Car', 'Toyota Glanza', 2, 2, 4.6, ['AC On', 'Non-Smoking'], '+91 98962 74018', 'evening', 2, 'oneway', ''),
  R('cp-31', 'Ritvik Anand', 'Chitkara Picasso Block', 'Ambala Mullana Chowk', '05:00 PM', 'Car', 'Tata Tiago', 3, 3, 4.5, ['AC On', 'Backpack Space'], '+91 98133 85649', 'evening', 1, 'oneway', ''),
  /* ---- ROUND TRIP (21) ---- */
  R('rt-01', 'Harleen Dhaliwal', 'Chandigarh Sector 22 Market', 'Chitkara Rajpura Campus (NH-64)', '07:15 AM', 'Car', 'Honda Jazz', 4, 3, 4.8, ['AC On', 'Ladies Only', 'Backpack Space'], '+91 98760 41122', 'morning', 1, 'round', '04:00 PM'),
  R('rt-02', 'Gurnoor Bhullar', 'Chandigarh Panjab University Gate 2', 'Chitkara Turing Block (NH-64)', '07:55 AM', 'Car', 'Hyundai Venue', 4, 3, 4.7, ['AC On', 'Music Allowed', 'Non-Smoking'], '+91 98152 70931', 'morning', 2, 'round', '04:15 PM'),
  R('rt-03', 'Eshaan Mittal', 'Chandigarh Manimajra', 'Chitkara Main Gate Rajpura', '08:35 AM', 'Bike', 'TVS Ronin', 1, 1, 4.6, ['Helmet Provided', 'Phone Charging'], '+91 99143 22081', 'morning', 1, 'round', '04:30 PM'),
  R('rt-04', 'Navneet Cheema', 'Mohali Phase 11', 'Chitkara Picasso Block', '07:30 AM', 'Car', 'Tata Tigor', 3, 3, 4.7, ['AC On', 'Backpack Space', 'Non-Smoking'], '+91 98725 66310', 'morning', 2, 'round', '04:45 PM'),
  R('rt-05', 'Ishita Bajaj', 'Mohali Sector 70', 'Chitkara Le Corbusier', '08:10 AM', 'Car', 'Maruti Celerio', 2, 1, 4.9, ['AC On', 'Ladies Only', 'Phone Charging'], '+91 98881 30457', 'morning', 1, 'round', '05:00 PM'),
  R('rt-06', 'Kabir Anand', 'Mohali Phase 2', 'Chitkara Rajpura Campus (NH-64)', '08:50 AM', 'Bike', 'Honda CB Shine', 1, 1, 4.5, ['Helmet Provided', 'Music Allowed'], '+91 97790 51268', 'morning', 2, 'round', '04:12 PM'),
  R('rt-07', 'Mandeep Sekhon', 'Zirakpur Airport Road Chowk', 'Chitkara Turing Block (NH-64)', '07:45 AM', 'Car', 'Hyundai Exter', 4, 3, 4.8, ['AC On', 'Music Allowed', 'Backpack Space'], '+91 98140 93376', 'morning', 1, 'round', '04:27 PM'),
  R('rt-08', 'Diya Kohli', 'Zirakpur Patiala Road', 'Chitkara Main Gate Rajpura', '08:25 AM', 'Car', 'Maruti Wagon R', 2, 2, 4.7, ['AC On', 'Ladies Only'], '+91 98551 18742', 'morning', 2, 'round', '04:42 PM'),
  R('rt-09', 'Rajat Dhingra', 'Zirakpur Lohgarh', 'Chitkara Picasso Block', '07:20 AM', 'Car', 'Maruti S-Presso', 3, 2, 4.5, ['AC On', 'Backpack Space'], '+91 98763 40915', 'morning', 1, 'round', '04:57 PM'),
  R('rt-10', 'Simarjit Brar', 'Panchkula Sector 15', 'Chitkara Le Corbusier', '08:00 AM', 'Car', 'Honda Elevate', 4, 3, 4.9, ['AC On', 'Backpack Space', 'Non-Smoking'], '+91 98154 27063', 'morning', 2, 'round', '04:09 PM'),
  R('rt-11', 'Avni Chaudhary', 'Panchkula Industrial Area Phase 1', 'Chitkara Rajpura Campus (NH-64)', '08:40 AM', 'Car', 'Tata Tiago EV', 4, 2, 4.8, ['AC On', 'Ladies Only', 'Phone Charging'], '+91 98729 85514', 'morning', 1, 'round', '04:24 PM'),
  R('rt-12', 'Yash Vardhan', 'Panchkula Sector 26', 'Chitkara Turing Block (NH-64)', '07:35 AM', 'Bike', 'Suzuki Gixxer', 1, 1, 4.6, ['Helmet Provided', 'Music Allowed'], '+91 99158 63320', 'morning', 2, 'round', '04:39 PM'),
  R('rt-13', 'Jaskaran Ahluwalia', 'Ambala Cantt Railway Station', 'Chitkara Main Gate Rajpura', '08:15 AM', 'Car', 'Skoda Kushaq', 4, 3, 4.8, ['AC On', 'Music Allowed', 'Backpack Space'], '+91 98960 12874', 'morning', 1, 'round', '04:54 PM'),
  R('rt-14', 'Muskan Taneja', 'Ambala City Bus Stand', 'Chitkara Picasso Block', '08:55 AM', 'Car', 'Maruti Dzire', 2, 1, 4.7, ['AC On', 'Ladies Only', 'Non-Smoking'], '+91 98127 44509', 'morning', 2, 'round', '04:06 PM'),
  R('rt-15', 'Vansh Chadha', 'Ambala Sector 7', 'Chitkara Le Corbusier', '07:50 AM', 'Bike', 'Hero Xtreme', 1, 1, 4.5, ['Helmet Provided', 'Phone Charging'], '+91 97811 29036', 'morning', 1, 'round', '04:21 PM'),
  R('rt-16', 'Baljinder Khosla', 'Patiala Rajindra Hospital Road', 'Chitkara Rajpura Campus (NH-64)', '08:30 AM', 'Car', 'Kia Carens', 4, 3, 4.7, ['AC On', 'Backpack Space', 'Phone Charging'], '+91 98780 73641', 'morning', 2, 'round', '04:36 PM'),
  R('rt-17', 'Sehaj Dua', 'Patiala Urban Estate Phase 2', 'Chitkara Turing Block (NH-64)', '07:25 AM', 'Car', 'Toyota Etios', 4, 4, 4.6, ['AC On', 'Music Allowed'], '+91 98144 58290', 'morning', 1, 'round', '04:51 PM'),
  R('rt-18', 'Aryan Garg', 'Patiala Adalat Bazaar', 'Chitkara Main Gate Rajpura', '08:05 AM', 'Car', 'Honda Amaze', 3, 3, 4.6, ['AC On', 'Music Allowed'], '+91 99882 41705', 'morning', 2, 'round', '04:03 PM'),
  R('rt-19', 'Prabhleen Kaur', 'Rajpura Old Town', 'Chitkara Picasso Block', '08:45 AM', 'Car', 'Maruti Alto', 2, 2, 4.8, ['AC On', 'Ladies Only', 'Non-Smoking'], '+91 98725 30168', 'morning', 1, 'round', '04:18 PM'),
  R('rt-20', 'Harsh Vohra', 'Rajpura Vikas Nagar', 'Chitkara Le Corbusier', '07:40 AM', 'Car', 'Tata Altroz', 3, 3, 4.7, ['AC On', 'Music Allowed', 'Backpack Space'], '+91 98551 90427', 'morning', 2, 'round', '04:33 PM'),
  R('rt-21', 'Tejas Bhalla', 'Rajpura Ghanaur Road', 'Chitkara Rajpura Campus (NH-64)', '08:20 AM', 'Bike', 'Bajaj CT 110', 1, 1, 4.5, ['Helmet Provided', 'Music Allowed'], '+91 97800 67253', 'morning', 1, 'round', '04:48 PM')
];

export const INITIAL_REVIEWS = [
  {
    name: 'Rohan Gupta',
    meta: 'B.Tech CSE, 3rd Year • Commutes from Mohali',
    rating: 5,
    text: 'Travelling from Mohali Phase 7 to Chitkara everyday was burning a ₹7,000 hole in my pocket every month. With CarpoolCampus, I split fuel with 3 classmates in my i20. Now my commute is almost free and I made great friends!'
  },
  {
    name: 'Anupriya Pandey',
    meta: 'Chitkara University, Punjab',
    rating: 5,
    text: 'CarpoolCampus is a convenient and cost-effective platform for students to find and share rides. Easy to use, helpful for daily commuting, and has great potential with additional safety features.'
  },
  {
    name: 'Simran Kaur',
    meta: 'B.Tech ECE, 2nd Year • Commutes from Chandigarh',
    rating: 4,
    text: "Booking a seat is quick and I love that the driver's phone number only unlocks after my seat is confirmed. Feels much safer than random lift-sharing groups."
  },
  {
    name: 'Priya Nair',
    meta: 'Mechanical Engg, 2nd Year • Commutes from Zirakpur',
    rating: 5,
    text: 'I used to spend ₹120 on autos every day. Splitting rides with classmates cut that by more than half.'
  },
  {
    name: 'Aman Kapoor',
    meta: 'CSE, 4th Year • Commutes from Mohali',
    rating: 5,
    text: 'Offering my empty seats on the way to Mohali covers most of my fuel cost every week.'
  },
  {
    name: 'Gurleen Bedi',
    meta: 'Design, 1st Year • Commutes from Panchkula',
    rating: 4,
    text: 'As a first-year, finding a verified ride with students from my own campus gave me the confidence to commute on day one.'
  }
];
