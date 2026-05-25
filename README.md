# WorkPulse - Personal Productivity Dashboard

A modern, full-stack personal productivity dashboard designed to help you track daily tasks, manage long-term goals, monitor your finances, and integrate your calendar. Built with React, Node.js, Express, and MySQL.

## Features

*   **SaaS-Inspired UI**: Beautiful glassmorphism design, dark/light themes, and custom wallpapers.
*   **Advanced Analytics**: Interactive Chart.js graphs for Task momentum, Goal achievement, and Cash flow trends.
*   **Daily Task Manager**: Track tasks with priority levels (High/Medium/Low) and auto-filtering for today/tomorrow.
*   **Smart Goal Tracking**: Define long-term goals with specific work days, and let the app automatically generate your daily tasks!
*   **Financial Tracker**: Track income and expenses with automatic category aggregation, savings rate calculation, and multi-currency support (USD, EUR, GBP, SEK, etc.).
*   **Google Calendar Integration**: Securely embed your personal Google Calendar directly into the dashboard.

## Prerequisites

Before you begin, ensure you have the following installed on your machine:
*   [Node.js](https://nodejs.org/) (v16 or higher)
*   [MySQL Server](https://dev.mysql.com/downloads/installer/) (v8.0 or higher)

## Database Setup

You do **not** need to manually create the tables (the app will do that for you automatically!), but you do need to create the database itself.

1. Open your MySQL Command Line, MySQL Workbench, or phpMyAdmin.
2. Run the following command to create an empty database:
   ```sql
   CREATE DATABASE personal_dashboard;
   ```
3. Ensure you know your MySQL `username` (usually `root`) and `password`.

## Setup

1. **Install dependencies**:
   Open your terminal in the project folder and run:
   ```bash
   npm install
   ```

2. **Configure the Environment**:
   Create a new file named `.env` in the root folder of the project.
   Add your MySQL database credentials like this:
   ```bash
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=personal_dashboard
   PORT=4000
   ```
   *(Replace `your_mysql_password` with your actual MySQL password)*

3. **Start the App**:
   If you are on Windows, you can simply double-click the **`run.bat`** file on your desktop or project folder to start the app instantly!
   
   *Important: If you move `run.bat` to your desktop, right-click it, select **Edit**, and update the `cd /d "c:\Users\sachindapc\IdeaProjects\personal-dashboard"` line to match the actual folder path where you saved this project!*
   
   Alternatively, run this in your terminal:
   ```bash
   npm run dev
   ```

## Initial App Configuration

Once the app is running, go to the **Settings** page in the sidebar to complete your setup:
1. **Set your Currency**: Choose your local currency (USD, EUR, SEK, etc.) to update the financial dashboard automatically.
2. **Connect Google Calendar**: Paste your Google Calendar Embed URL to view your agenda directly in the app.
3. **Personalize**: Choose a Dark/Light theme, add your name, and select a wallpaper!

## Troubleshooting

*   **Database connection refused**: Double-check your `.env` file to ensure the `DB_PASSWORD` is correct and your MySQL service is actively running in the background.
*   **Missing packages**: If the server fails to start complaining about a missing module (like `chart.js`), run `npm install` one more time.

---
*This is a local, privacy-first application. All data is securely stored in your local MySQL database and is never sent to the cloud.*
