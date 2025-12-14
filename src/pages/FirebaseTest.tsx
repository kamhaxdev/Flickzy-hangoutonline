import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CheckCircle2, XCircle, AlertCircle } from "lucide-react";
import { auth } from "@/lib/firebase";

const FirebaseTest: React.FC = () => {
  const [testResults, setTestResults] = useState<any>({});

  const runTests = () => {
    const results: any = {};

    // Test 1: Check environment variables
    results.envVars = {
      apiKey: !!import.meta.env.VITE_FIREBASE_API_KEY,
      authDomain: !!import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
      projectId: !!import.meta.env.VITE_FIREBASE_PROJECT_ID,
      storageBucket: !!import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: !!import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
      appId: !!import.meta.env.VITE_FIREBASE_APP_ID,
    };

    // Test 2: Check Firebase initialization
    results.firebaseInit = !!auth;

    // Test 3: Show actual values (for debugging)
    results.actualValues = {
      apiKey: import.meta.env.VITE_FIREBASE_API_KEY?.substring(0, 10) + '...',
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    };

    setTestResults(results);
  };

  const allEnvVarsPresent = testResults.envVars && Object.values(testResults.envVars).every(v => v === true);

  return (
    <div className="min-h-screen gradient-bg-dark py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <Card className="bg-card/50 backdrop-blur-sm border-primary/20">
          <CardHeader>
            <CardTitle className="text-3xl">Firebase Configuration Test</CardTitle>
            <CardDescription>
              Check if Firebase is properly configured
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <Button onClick={runTests} size="lg" className="w-full">
              Run Diagnostic Tests
            </Button>

            {Object.keys(testResults).length > 0 && (
              <div className="space-y-4">
                {/* Environment Variables Check */}
                <Alert variant={allEnvVarsPresent ? "default" : "destructive"}>
                  <div className="flex items-start gap-3">
                    {allEnvVarsPresent ? (
                      <CheckCircle2 className="w-5 h-5 text-green-500 mt-0.5" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-500 mt-0.5" />
                    )}
                    <div className="flex-1">
                      <h3 className="font-semibold mb-2">Environment Variables</h3>
                      <div className="space-y-1 text-sm">
                        {Object.entries(testResults.envVars).map(([key, value]) => (
                          <div key={key} className="flex items-center gap-2">
                            {value ? (
                              <CheckCircle2 className="w-4 h-4 text-green-500" />
                            ) : (
                              <XCircle className="w-4 h-4 text-red-500" />
                            )}
                            <span>VITE_FIREBASE_{key.toUpperCase()}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </Alert>

                {/* Firebase Initialization Check */}
                <Alert variant={testResults.firebaseInit ? "default" : "destructive"}>
                  <div className="flex items-start gap-3">
                    {testResults.firebaseInit ? (
                      <CheckCircle2 className="w-5 h-5 text-green-500 mt-0.5" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-500 mt-0.5" />
                    )}
                    <div>
                      <h3 className="font-semibold mb-1">Firebase Initialization</h3>
                      <p className="text-sm">
                        {testResults.firebaseInit
                          ? "Firebase Auth is initialized successfully"
                          : "Firebase Auth failed to initialize"}
                      </p>
                    </div>
                  </div>
                </Alert>

                {/* Actual Values */}
                <Alert>
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-blue-500 mt-0.5" />
                    <div className="flex-1">
                      <h3 className="font-semibold mb-2">Configuration Values</h3>
                      <div className="space-y-1 text-sm font-mono">
                        <div>API Key: {testResults.actualValues?.apiKey}</div>
                        <div>Auth Domain: {testResults.actualValues?.authDomain}</div>
                        <div>Project ID: {testResults.actualValues?.projectId}</div>
                      </div>
                    </div>
                  </div>
                </Alert>

                {/* Next Steps */}
                <Alert>
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-yellow-500 mt-0.5" />
                    <div className="flex-1">
                      <h3 className="font-semibold mb-2">Important: Enable Authentication Methods</h3>
                      <AlertDescription className="space-y-2">
                        <p>Even if all tests pass, you MUST enable authentication methods in Firebase Console:</p>
                        <ol className="list-decimal list-inside space-y-1 ml-2">
                          <li>Go to Firebase Console → Authentication → Sign-in method</li>
                          <li>Enable "Email/Password" (REQUIRED)</li>
                          <li>Enable "Google" (Optional)</li>
                          <li>Enable "Phone" (Optional)</li>
                        </ol>
                        <div className="mt-3">
                          <a
                            href="https://console.firebase.google.com/project/flickzy-1b7ec/authentication/providers"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary hover:underline font-medium"
                          >
                            → Open Firebase Console (Authentication)
                          </a>
                        </div>
                      </AlertDescription>
                    </div>
                  </div>
                </Alert>

                {/* Common Errors */}
                <Alert variant="default">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-blue-500 mt-0.5" />
                    <div className="flex-1">
                      <h3 className="font-semibold mb-2">Common Errors & Solutions</h3>
                      <div className="space-y-3 text-sm">
                        <div>
                          <strong className="text-red-500">Error: "auth/operation-not-allowed"</strong>
                          <p className="text-muted-foreground mt-1">
                            → Email/Password authentication is not enabled in Firebase Console
                          </p>
                        </div>
                        <div>
                          <strong className="text-red-500">Error: "auth/configuration-not-found"</strong>
                          <p className="text-muted-foreground mt-1">
                            → Environment variables are missing or incorrect
                          </p>
                        </div>
                        <div>
                          <strong className="text-red-500">Error: "auth/invalid-api-key"</strong>
                          <p className="text-muted-foreground mt-1">
                            → API key in .env is incorrect
                          </p>
                        </div>
                        <div>
                          <strong className="text-red-500">Error: "auth/unauthorized-domain"</strong>
                          <p className="text-muted-foreground mt-1">
                            → Add your domain to authorized domains in Firebase Console
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </Alert>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default FirebaseTest;
