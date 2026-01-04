# 🐾 PetAdopt – Full-Stack Real-Time Pet Adoption Platform

PetAdopt is a full-stack web application that connects pet shelters and animal lovers on a single digital platform.
It manages the complete **pet adoption lifecycle** — from pet discovery to real-time communication and adoption approval.

The platform is designed with a strong focus on **real-time updates, secure authentication, and user-friendly experience**, making it suitable for real-world adoption use cases.

---

## ✨ Key Features

### 📡 Real-Time Communication

* One-to-one real-time chat between adopters and pet owners using **Firebase Firestore (onSnapshot)**
* Instant notifications for user actions using **react-hot-toast**

---

### 🔄 Adoption Workflow Management

* Users can send adoption requests for available pets
* Request status tracking (Pending / Approved / Rejected)
* Pet owners can approve or reject requests from their dashboard
* Pet status automatically changes from **Available** to **Adopted** after approval
* Contact details (phone & address) are shared only after request approval

---

### 🛠️ Pet & User Management

* Multiple image upload with compression using **browser-image-compression**
* Owners can add, edit, or delete pet listings
* View number of pending adoption requests per pet
* User profile management with editable contact details
* Wishlist feature to save favorite pets

---

## 💻 Tech Stack

* **Frontend:** React.js, Bootstrap 5
* **Backend & Database:** Firebase Firestore (NoSQL)
* **Authentication:** Firebase Authentication
* **Storage:** Firebase Storage / Cloudinary
* **Icons:** React Icons
* **Notifications:** react-hot-toast

---

## 📂 Project Structure

```
src/
├── pages/
│   ├── HomePage.js              # Pet discovery feed
│   ├── PetDetailsPage.js        # Pet details & image gallery
│   ├── ChatPage.js              # Real-time chat system
│   ├── MyRequestsPage.js        # User's sent requests
│   ├── RequestsForMyPetsPage.js # Owner's received requests
│   ├── AddPetPage.js            # Add pet listing
│   └── EditPetPage.js           # Edit pet listing
│
├── firebase/
│   └── config.js                # Firebase configuration
```

---

## ⚙️ Installation & Setup

### 1️⃣ Clone the Repository

```bash
git clone https://github.com/jha-sweta/PetAdopt.git
cd PetAdopt
```

### 2️⃣ Install Dependencies

```bash
npm install
npm install react-hot-toast react-icons browser-image-compression bootstrap
```

---

### 3️⃣ Firebase Configuration

Add your Firebase credentials in:

```
src/firebase/config.js
```

Enable the following services in Firebase Console:

* Firestore Database
* Authentication (Email/Password)
* Firebase Storage

---

### 4️⃣ Run the Application

```bash
npm start
```

The application will run at:

```
http://localhost:3000
```

---

## 🤝 Contributing

Contributions are welcome!
Fork the repository, create a new branch, and submit a pull request.

---

## ❤️ Purpose

PetAdopt is built with the goal of helping pets find **safe, loving, and permanent homes** through technology.

---

⭐ **If you like this project, don’t forget to star the repository!**

