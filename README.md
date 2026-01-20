# ArcOfHer: Your Period Bestie

## Mission
To empower adolescent girls with knowledge about their menstrual health through accessible, friendly AI-powered guidance.

## Vision
A world where young people understand their bodies, recognize menstrual health as a vital sign, and feel confident seeking care when needed.

## What is ArcOfHer?
ArcOfHer is an AI-powered symptom checker designed specifically for adolescent girls and their caregivers to distinguish between normal and abnormal menstruation patterns, delivered through a friendly, approachable digital mascot.

## How ArcOfHer Works

### User Journey:

1. **Onboarding**: Brief questionnaire establishes baseline information about age, menstrual history, and concerns.
2. **Assessment**: When users report concerns or unusual symptoms, ArcOfHer guides them through a conversational assessment using clinically-validated questions.
3. **Personalized Guidance**:
   - **Green**: Reassurance when patterns are within normal range.
   - **Red**: Clear guidance to seek healthcare when patterns suggest potential issues.
4. **Educational Content**: Contextual information about menstrual health delivered through engaging, age-appropriate explanations.
5. **Healthcare Connection**: When needed, helps prepare for healthcare visits with symptom summaries and questions to ask.

### User Experience:
The interface balances friendly engagement with medical credibility, using accessible language while maintaining scientific accuracy.

## Datasets & Knowledge Base

### Medical Foundation:
- ACOG Committee Opinion No. 651 (2015): Core guidelines on normal menstrual parameters.
- Society for Adolescent Health and Medicine clinical recommendations.

## Development

### Project Structure
- **backend**: Express.js API server with API endpoints
- **frontend**: (Coming soon) User interface for the ArcOfHer application

### Architecture

#### Database
ArcOfHer uses a dual-database approach to simplify development while maintaining production readiness:

- **Development**: SQLite for local development (no setup required)
- **Production**: Azure SQL Database for scalable cloud deployment
- **ORM**: Knex.js provides a unified query interface across both database types

This architecture allows developers to work locally without needing to set up a database server, while ensuring a smooth transition to production with Azure SQL.

#### Backend
- **API Server**: Express.js handles HTTP requests and routing
- **Data Models**: Knex.js models for database interaction
- **Authentication**: (Coming soon) JWT-based authentication
- **Middleware**: Express middleware for request processing

### Backend Port Configuration & macOS Compatibility

By default, the backend runs on:

- **Port 5000** on Windows/Linux
- **Port 5001** on macOS (to avoid conflict with AirPlay)

You can override this by creating a `.env` file in `/backend`:

```env
PORT=5050
```

### Getting Started

#### Backend Setup

1. Navigate to the backend directory and install dependencies, return to root:
   ```
   cd backend; npm install; cd ..
   ```

2. Navigated to the frontend directory and build dependencies:
   ```
   cd frontend; npm install; npm run build
   ```

3. Run frontend (activates backend by itself with concurrently)
   ```
   npm run dev
   ```

### Technologies Used
- **Backend**: Node.js, Express.js
- **Database**: SQLite (dev), Azure SQL (production)
- **ORM**: Knex.js for database queries
- **Testing**: Vitest, Supertest
- **Documentation**: Docusaurus (see `/docs` directory)

---

## 🤝 Contributing

We welcome contributions to the ArcOfHer project!

### 🪜 How to Start:

1. Fork the repository  
2. Create a new branch: `git checkout -b feature/your-feature`  
3. Make your changes  
4. Commit: `git commit -m "Add: your feature"`  
5. Push: `git push origin feature/your-feature`  
6. Open a Pull Request 🚀

Please read our [contributing guidelines](CONTRIBUTING.md) before submitting PRs.  
> If you're new, check out [`good first issue`](https://github.com/lmcrean/dottie/labels/good%20first%20issue) to get started.

---
