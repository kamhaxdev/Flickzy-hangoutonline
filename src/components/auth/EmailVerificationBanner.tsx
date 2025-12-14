import { useState } from "react";
import type { FC } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Mail, RefreshCw, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/contexts/FirebaseAuthContext";

const EmailVerificationBanner: FC = () => {
  const { user, sendVerificationEmail, reloadUser } = useAuth();
  const [isResending, setIsResending] = useState(false);
  const [isChecking, setIsChecking] = useState(false);

  // Only show for email/password users who haven't verified
  if (!user || user.emailVerified || !user.email || user.providerData[0]?.providerId !== 'password') {
    return null;
  }

  const handleResendEmail = async () => {
    setIsResending(true);
    try {
      await sendVerificationEmail();
    } catch (error) {
      console.error('Resend error:', error);
    } finally {
      setIsResending(false);
    }
  };

  const handleCheckVerification = async () => {
    setIsChecking(true);
    try {
      await reloadUser();
      if (user.emailVerified) {
        window.location.reload();
      }
    } catch (error) {
      console.error('Check verification error:', error);
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <Alert className="border-yellow-500/50 bg-yellow-500/10">
      <div className="flex items-start gap-3">
        <Mail className="w-5 h-5 text-yellow-500 mt-0.5" />
        <div className="flex-1">
          <h3 className="font-semibold mb-1">Email Verification Required</h3>
          <AlertDescription className="space-y-3">
            <p className="text-sm">
              We've sent a verification email to <strong>{user.email}</strong>. 
              Please check your inbox and spam folder, then click the verification link.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                onClick={handleCheckVerification}
                disabled={isChecking}
                size="sm"
                variant="outline"
              >
                {isChecking ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    Checking...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    I've Verified My Email
                  </>
                )}
              </Button>
              <Button
                onClick={handleResendEmail}
                disabled={isResending}
                size="sm"
                variant="ghost"
              >
                {isResending ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Mail className="w-4 h-4 mr-2" />
                    Resend Email
                  </>
                )}
              </Button>
            </div>
          </AlertDescription>
        </div>
      </div>
    </Alert>
  );
};

export default EmailVerificationBanner;
