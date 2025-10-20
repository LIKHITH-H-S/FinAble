# FinAble - Accessible Digital Banking

FinAble is an inclusive digital banking assistant designed specifically for differently-abled users. This project provides voice-driven, accessible banking operations with features like voice banking, mobility assistance, and accessibility support.

## Features

### ✅ Currently Implemented
- **Accessible Landing Page** with narration support
- **User Authentication** (Sign up/Login with form validation)
- **Dashboard** with account summary and quick actions
- **Accessibility Controls** (High contrast mode, font size adjustment)
- **Text-to-Speech** integration for screen readers
- **WCAG 2.1 Compliance** (ARIA labels, keyboard navigation)

### 🚧 In Development
- Send/Receive Money flows
- Transaction History
- Voice command integration
- Advanced accessibility modes

## Tech Stack

- **Frontend**: React 18 with Material-UI
- **Accessibility**: ARIA labels, screen reader support, keyboard navigation
- **Styling**: Material-UI with custom accessibility themes

## Getting Started

### Prerequisites
- Node.js (version 16 or higher)
- npm or yarn

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm start
   ```

3. **Open your browser:**
   Navigate to `http://localhost:3000`

## Project Structure

```
src/
├── components/          # Reusable UI components
├── pages/              # Page components
│   ├── LandingPage.js  # Main landing page
│   ├── SignUp.js       # User registration
│   ├── Login.js        # User login
│   └── Dashboard.js    # User dashboard
├── contexts/
│   └── AccessibilityContext.js  # Accessibility state management
├── styles/
│   └── accessibility.css        # Accessibility styles
└── App.js              # Main app component
```

## Accessibility Features

### Current Features
- **Narrate Page**: Click the volume icon to hear page content
- **High Contrast Mode**: Toggle for better visibility
- **Font Size Adjustment**: Large, medium, and small text options
- **Keyboard Navigation**: Full keyboard accessibility
- **Screen Reader Support**: ARIA labels and semantic HTML

### Keyboard Shortcuts
- **Tab**: Navigate through interactive elements
- **Enter/Space**: Activate buttons and links
- **Escape**: Close modals and dialogs

## Development

### Available Scripts

- `npm start` - Runs the app in development mode
- `npm test` - Launches the test runner
- `npm run build` - Builds the app for production

### Code Style
- Uses ESLint for code linting
- Follows React accessibility best practices
- Material-UI component library for consistent styling

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:
- Create an issue in the repository
- Contact the development team

---

**Made with ❤️ for accessibility and inclusion**
