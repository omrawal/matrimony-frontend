import React, { useState, useEffect } from 'react';
import Button from '../components/Button';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_URL } from '../utils/api';

export default function Register() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isContinuing, setIsContinuing] = useState(false);
  const [generatedId, setGeneratedId] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [continueError, setContinueError] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({
    password: '',
    email: '',
    first_name: '',
    last_name: '',
    phone_number: '',
    date_of_birth: '',
    gender: '',
    terms_accepted: false
  });

  const calculateAge = (dobString) => {
    if (!/^\d{2}\/\d{2}\/\d{4}$/.test(dobString)) return null;
    const parts = dobString.split('/');
    if (parts.length !== 3) return null;
    
    const day = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1; // Month is 0-indexed
    const year = parseInt(parts[2], 10);
    
    if (isNaN(day) || isNaN(month) || isNaN(year)) return null;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const birthDate = new Date(year, month, day);
    
    // Validate date
    if (
      birthDate.getDate() !== day
      || birthDate.getMonth() !== month
      || birthDate.getFullYear() !== year
    ) {
        return null;
    }
    
    if (birthDate > today) return null;

    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const handleChange = (e) => {
    const { name, value, checked } = e.target;
    
    // Format phone_number - only digits, max 10
    if (name === 'phone_number') {
        const digits = value.replace(/\D/g, '').substring(0, 10);
        setFormData({ ...formData, [name]: digits });
    } 
    // Format date_of_birth as DD/MM/YYYY
    else if (name === 'date_of_birth') {
        // Remove non-digits
        const digits = value.replace(/\D/g, '');
        // Format as DD/MM/YYYY
        let formatted = '';
        if (digits.length > 0) {
            formatted = digits.substring(0, 2);
            if (digits.length >= 3) {
                formatted += '/' + digits.substring(2, 4);
            }
            if (digits.length >= 5) {
                formatted += '/' + digits.substring(4, 8);
            }
        }
        setFormData({ ...formData, [name]: formatted });
    } else if (name === 'terms_accepted') {
      // For checkboxes, use the checked state instead of value prop
      setFormData({ ...formData, [name]: checked });
    } else {
      setFormData({ ...formData, [name]: value });
    }
    setErrorMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    if (!formData.gender) {
      return setErrorMessage('Please select your gender.');
    }
    if (formData.phone_number.length !== 10) {
      return setErrorMessage('Phone number must be exactly 10 digits.');
    }
    if (formData.password.length < 8) {
      return setErrorMessage('Password must be at least 8 characters long.');
    }
    if (!formData.terms_accepted) {
      return setErrorMessage('You must accept the Terms of Service and Privacy Policy to register.');
    }
    if (formData.password !== confirmPassword) {
      return setErrorMessage('Passwords do not match.');
    }
    if (!formData.date_of_birth) {
      return setErrorMessage('Please enter your date of birth.');
    }
    const userAge = calculateAge(formData.date_of_birth);
    if (userAge === null) {
      return setErrorMessage('Please enter a valid date of birth in DD/MM/YYYY format.');
    }
    if (userAge < 18) {
      return setErrorMessage('You must be at least 18 years old to register.');
    }
    setIsSubmitting(true);
    try {
      const response = await axios.post(`${API_URL}/users/`, formData);
      setGeneratedId(response.data.username);
      // navigate('/login');
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data) {
        const errorData = err.response.data;
        const statusCode = err.response.status;

        // Ensure it's a 400 validation error (JSON) and NOT a 500 crash (HTML string)
        if (statusCode === 400 && typeof errorData === 'object') {
          const formattedErrors = Object.keys(errorData).map(field => {
            const fieldName = field.replace('_', ' ').toUpperCase();
            const message = Array.isArray(errorData[field]) ? errorData[field][0] : errorData[field];
            return `${fieldName}: ${message}`;
          });

          setErrorMessage(formattedErrors.join(' | '));
        } else {
          // Fallback if the server actually crashes or sends HTML
          setErrorMessage('Server Error: Registration could not be processed right now. Please try again later.');
        }
      } else {
        setErrorMessage('A network error occurred. Please check your connection and try again.');
      }
    }
    finally {
      setIsSubmitting(false);
    }
  };

  const handleContinueToProfile = async () => {
    setContinueError('');
    setIsContinuing(true);
    try {
      const response = await axios.post(`${API_URL}/login/`, {
        username: generatedId,
        password: formData.password,
      });
      if (!response.data.token || !response.data.user_id) {
        throw new Error('Login response did not include the required session details.');
      }

      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user_id', response.data.user_id);
      navigate('/verify-account', { replace: true });
    } catch (err) {
      console.error('Automatic sign-in after registration failed:', err);
      setContinueError(
        'Your profile was created, but automatic sign-in failed. Please sign in with your new ID and password.'
      );
    } finally {
      setIsContinuing(false);
    }
  };

  const dateOfBirthAge = formData.date_of_birth.length === 10
    ? calculateAge(formData.date_of_birth)
    : null;
  const dateOfBirthError = formData.date_of_birth.length === 10
    ? dateOfBirthAge === null
      ? 'Enter a valid date in DD/MM/YYYY format.'
      : dateOfBirthAge < 18
        ? 'You must be at least 18 years old to register.'
        : ''
    : '';

  if (generatedId) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream p-4">
        <div className="bg-white border border-border rounded-2xl p-8 max-w-md w-full text-center shadow-sm space-y-6">
          <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto text-3xl">✓</div>
          <div>
            <h2 className="text-2xl font-serif font-bold text-primary">Profile Created!</h2>
            <p className="text-text/60 text-sm mt-2">Your official BSS Matrimony ID is:</p>
            <div className="bg-primary/10 text-primary font-mono text-2xl py-3 px-6 rounded-lg inline-block mt-3 font-bold tracking-widest border border-primary/20">
              {generatedId}
            </div>
          </div>
          <div className="text-xs text-text/60 bg-cream p-4 rounded-lg border border-border">
            <p><strong>Note:</strong> To ensure community trust, additional details (like Government ID proof) will be required to unlock full features.</p>
          </div>
          {continueError && (
            <p role="alert" className="text-sm font-medium text-red-600">
              {continueError}
            </p>
          )}
          <Button
            onClick={handleContinueToProfile}
            disabled={isContinuing}
            className="w-full py-3"
          >
            {isContinuing ? 'Signing in...' : 'Continue to profile setup'}
          </Button>
          {continueError && (
            <Button
              onClick={() => navigate('/login')}
              className="w-full py-3"
            >
              Sign in manually
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center bg-cream py-12">
      <div className="container grid md:grid-cols-2 gap-8 items-center">
        <div className="space-y-4">
          <p className="text-sm text-primary font-medium tracking-wide">Join our community</p>
          <h1 className="text-3xl font-serif font-semibold text-primary">Create your profile in minutes.</h1>
          <p className="text-sm text-text/60 max-w-xl">
            Registration is chargeable, with fees paid offline through Brahman Seva Samaj. Provide your details below to get started.
          </p>
        </div>

        <div className="bg-white border border-border rounded-xl p-6 shadow-sm">
          <h2 className="text-lg font-serif font-semibold mb-4 text-primary">Register Account</h2>
          {errorMessage && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600 font-medium">
              {errorMessage}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Phone Number with +91 visual prefix */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-text/60">Primary Phone Number (WhatsApp Recommended) *</label>
              <div className="flex items-stretch rounded-lg border border-border bg-white overflow-hidden focus-within:ring-2 focus-within:ring-primary/20 transition-all">
                <span className="flex items-center px-4 bg-cream text-text/50 text-sm border-r border-border font-semibold">
                  +91
                </span>
                <input
                  type="tel"
                  className="w-full p-3 bg-transparent text-sm text-text focus:outline-none"
                  name="phone_number"
                  value={formData.phone_number}
                  onChange={handleChange}
                  placeholder="10-digit mobile number"
                  maxLength="10"
                  pattern="\d{10}"
                  required
                />
              </div>
            </div>

            {/* Split row layout for first name and last name fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                className="w-full p-3 rounded-lg border border-border bg-white text-sm text-text focus:outline-primary focus:ring-2 focus:ring-primary"
                name="first_name"
                value={formData.first_name}
                onChange={handleChange}
                placeholder="First Name *"
                required
              />
              <input
                className="w-full p-3 rounded-lg border border-border bg-white text-sm text-text focus:outline-primary focus:ring-2 focus:ring-primary"
                name="last_name"
                value={formData.last_name}
                onChange={handleChange}
                placeholder="Last Name *"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label htmlFor="date_of_birth" className="block text-xs font-semibold text-text/60">
                  Date of Birth *
                </label>
                <input
                  id="date_of_birth"
                  type="text"
                  className="w-full p-3 rounded-lg border border-border bg-white text-sm text-text focus:outline-primary focus:ring-2 focus:ring-primary"
                  name="date_of_birth"
                  value={formData.date_of_birth}
                  onChange={handleChange}
                  required
                  placeholder="DD/MM/YYYY"
                  maxLength="10"
                  pattern="[0-9]{2}/[0-9]{2}/[0-9]{4}"
                  title="Enter your date of birth in DD/MM/YYYY format. You must be at least 18 years old."
                  aria-describedby="date_of_birth_help"
                  aria-invalid={Boolean(dateOfBirthError)}
                />
                <p id="date_of_birth_help" className="text-xs text-text/50">
                  Enter DD/MM/YYYY. You must be at least 18 years old.
                </p>
                {dateOfBirthError && (
                  <p role="alert" className="text-xs font-medium text-red-600">
                    {dateOfBirthError}
                  </p>
                )}
              </div>
              <div className="space-y-1">
                <label htmlFor="gender" className="block text-xs font-semibold text-text/60">Gender *</label>
                <select
                  id="gender"
                  className="w-full p-3 rounded-lg border border-border bg-white text-sm text-text focus:outline-primary focus:ring-2 focus:ring-primary"
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  required
                >
                  <option value="" disabled>Select Gender *</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>
            </div>
            <div className="space-y-2">
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="w-full p-3 pr-12 rounded-lg border border-border bg-white text-sm text-text focus:outline-primary focus:ring-2 focus:ring-primary"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Secure Password *"
                  minLength="8"
                  required
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text/50 hover:text-primary focus:outline-none"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                >
                  {showPassword ? (
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="m2 2 20 20" />
                      <path d="M6.5 6.5C3.8 8.4 2 12 2 12s3.5 7 10 7c1.7 0 3.2-.5 4.5-1.2" />
                      <path d="M10.7 5.1C11.1 5 11.6 5 12 5c6.5 0 10 7 10 7a15 15 0 0 1-2.1 3" />
                    </svg>
                  )}
                </button>
              </div>

              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  className="w-full p-3 pr-12 rounded-lg border border-border bg-white text-sm text-text focus:outline-primary focus:ring-2 focus:ring-primary"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    setErrorMessage('');
                  }}
                  placeholder="Confirm Password *"
                  minLength="8"
                  aria-invalid={Boolean(confirmPassword && formData.password !== confirmPassword)}
                  aria-describedby="confirm_password_help"
                  required
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text/50 hover:text-primary focus:outline-none"
                  onClick={() => setShowConfirmPassword((visible) => !visible)}
                  aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                  aria-pressed={showConfirmPassword}
                >
                  {showConfirmPassword ? (
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="m2 2 20 20" />
                      <path d="M6.5 6.5C3.8 8.4 2 12 2 12s3.5 7 10 7c1.7 0 3.2-.5 4.5-1.2" />
                      <path d="M10.7 5.1C11.1 5 11.6 5 12 5c6.5 0 10 7 10 7a15 15 0 0 1-2.1 3" />
                    </svg>
                  )}
                </button>
              </div>
              {confirmPassword && formData.password !== confirmPassword && (
                <p id="confirm_password_help" role="alert" className="text-xs font-medium text-red-600">
                  Passwords do not match.
                </p>
              )}
            </div>

            {/* Terms and Conditions acceptance - not mandatory but recommended */}
            <div className="space-y-1 pt-2">
              <label className="flex items-center gap-2 text-xs text-text/60">
                <input
                  type="checkbox"
                  name="terms_accepted"
                  checked={formData.terms_accepted}
                  onChange={handleChange}
                  value="yes"
                /> I agree to the
                <a
                  href="/terms-and-conditions"
                  className="text-primary hover:underline transition-colors"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Terms of Service and Privacy Policy
                </a>
                {/* To review the full terms before registering. */}
              </label>
            </div>

            <input
              type="email"
              className="w-full p-3 rounded-lg border border-border bg-white text-sm text-text focus:outline-primary focus:ring-2 focus:ring-primary"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Email Address (Optional)"
            />

            <div className="flex items-center justify-between pt-2">
              <Button
                type="submit"
                disabled={
                  isSubmitting
                  || Boolean(dateOfBirthError)
                  || Boolean(confirmPassword && formData.password !== confirmPassword)
                }
              >
                {isSubmitting ? 'Uploading...' : 'Create account'}
              </Button>
              <Link to="/login" className="text-sm text-text/60 hover:underline">
                Already registered?
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}