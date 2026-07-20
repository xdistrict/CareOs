const fs = require('fs');
const file = 'src/components/AuthView.tsx';
let content = fs.readFileSync(file, 'utf8');

content = content.replace(/const \{ login, signup, resetPassword \} = useAuth\(\);/, 'const { signInWithEmail, signUp, forgotPassword } = useAuth();');

const oldHandleSubmit = `  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      if (authMode === 'signin') {
        const result = await login(email, password);
        if (result && !result.success) {
          setErrorMsg(result.error || 'Invalid credentials');
        }
      } else if (authMode === 'signup') {
        if (password.length < 6) {
          throw new Error('Password must be at least 6 characters.');
        }
        if (!name.trim()) {
          throw new Error('Please enter your full name.');
        }
        
        const result = await signup(email, password, name, role);
        if (result && !result.success) {
           setErrorMsg(result.error || 'Failed to create account');
        }
      } else if (authMode === 'forgot') {
        await resetPassword(email);
        setSuccessMsg('If this email is registered, a reset link has been sent.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Authentication error');
    } finally {
      setIsLoading(false);
    }
  };`;

const newHandleSubmit = `  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      if (authMode === 'signin') {
        await signInWithEmail(email, password);
      } else if (authMode === 'signup') {
        if (password.length < 6) {
          throw new Error('Password must be at least 6 characters.');
        }
        if (!(name || '').trim()) {
          throw new Error('Please enter your full name.');
        }
        
        await signUp(email, password, name, role);
      } else if (authMode === 'forgot') {
        await forgotPassword(email);
        setSuccessMsg('If this email is registered, a reset link has been sent.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Authentication error');
    } finally {
      setIsLoading(false);
    }
  };`;

content = content.replace(oldHandleSubmit, newHandleSubmit);
fs.writeFileSync(file, content);
