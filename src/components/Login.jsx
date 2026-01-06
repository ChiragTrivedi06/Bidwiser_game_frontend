import { useState } from 'react';
import { config, setAuthToken, setUserId } from '../utils/config';
import './Login.css';

const Login = ({ onLoginSuccess }) => {
    const [step, setStep] = useState('mobile'); // 'mobile' or 'otp'
    const [mobileNumber, setMobileNumber] = useState('');
    const [otp, setOtp] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleRequestOtp = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        const url = `${config.apiUrl}/auth/otp/request/`;
        console.log('Requesting OTP from:', url);

        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    mobile_number: mobileNumber,
                    country_code: '+91'
                }),
            });

            const data = await response.json();
            console.log('OTP Request Response:', data);

            if (response.ok) {
                setStep('otp');
                // Handle nested data structure from backend
                const otpCode = data.data?.otp || data.otp;
                if (otpCode) {
                    console.log('Development OTP:', otpCode);
                }
            } else {
                setError(data.error || 'Failed to send OTP');
            }
        } catch (err) {
            console.error('Login error:', err);
            setError('Network error. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        const url = `${config.apiUrl}/auth/otp/verify/`;
        console.log('Verifying OTP at:', url);

        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    mobile_number: mobileNumber,
                    otp_code: otp,
                    country_code: '+91',
                    platform: 'web',
                    device_id: 'web_client_' + Date.now() // Simple unique ID for web
                }),
            });

            const data = await response.json();
            console.log('Verify Response:', data);

            if (response.ok) {
                // Handle nested data structure
                const responseData = data.data || data;

                // Save auth data
                setAuthToken(responseData.tokens.access);
                setUserId(responseData.user.id);

                // Notify parent
                onLoginSuccess(responseData.user);
            } else {
                setError(data.error || 'Invalid OTP');
            }
        } catch (err) {
            console.error('Verify error:', err);
            setError('Network error. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="login-container">
            <div className="login-card fade-in">
                <div className="login-header">
                    <h1 className="login-title">Bidwiser</h1>
                    <p className="login-subtitle">
                        {step === 'mobile' ? 'Enter your mobile number to play' : 'Verify your mobile number'}
                    </p>
                </div>

                {error && <div className="error-message shake">{error}</div>}

                {step === 'mobile' ? (
                    <form onSubmit={handleRequestOtp} className="login-form">
                        <div className="form-group">
                            <label className="form-label">Mobile Number</label>
                            <div className="input-wrapper">
                                <span className="country-code">+91</span>
                                <input
                                    type="tel"
                                    className="form-input"
                                    placeholder="Enter 10 digit number"
                                    value={mobileNumber}
                                    onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                                    required
                                    pattern="[0-9]{10}"
                                />
                            </div>
                        </div>
                        <button
                            type="submit"
                            className="btn-login"
                            disabled={isLoading || mobileNumber.length !== 10}
                        >
                            {isLoading ? <div className="spinner-small"></div> : 'Get OTP'}
                        </button>
                    </form>
                ) : (
                    <form onSubmit={handleVerifyOtp} className="login-form">
                        <div className="otp-info">
                            Enter the 4-digit code sent to<br />
                            <strong>+91 {mobileNumber}</strong>
                        </div>
                        <div className="form-group">
                            <input
                                type="text"
                                className="form-input otp-input"
                                placeholder="• • • •"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 4))}
                                required
                                pattern="[0-9]{4}"
                                autoFocus
                            />
                        </div>
                        <button
                            type="submit"
                            className="btn-login"
                            disabled={isLoading || otp.length !== 4}
                        >
                            {isLoading ? <div className="spinner-small"></div> : 'Verify & Play'}
                        </button>
                        <button
                            type="button"
                            className="back-button"
                            onClick={() => {
                                setStep('mobile');
                                setOtp('');
                                setError(null);
                            }}
                        >
                            Change Mobile Number
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
};

export default Login;
