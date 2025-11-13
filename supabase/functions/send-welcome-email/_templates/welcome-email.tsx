import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Link,
  Preview,
  Text,
  Section,
} from "https://esm.sh/@react-email/components@0.0.22";
import * as React from "https://esm.sh/react@18.3.1";

interface WelcomeEmailProps {
  email: string;
  role: string;
  resetLink: string;
  appUrl: string;
}

export const WelcomeEmail = ({
  email,
  role,
  resetLink,
  appUrl,
}: WelcomeEmailProps) => (
  <Html>
    <Head />
    <Preview>Welcome to the platform - Set your password</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>Welcome to Our Platform!</Heading>
        <Text style={text}>
          An administrator has created an account for you with the following details:
        </Text>
        <Section style={infoBox}>
          <Text style={infoText}>
            <strong>Email:</strong> {email}
          </Text>
          <Text style={infoText}>
            <strong>Role:</strong> {role}
          </Text>
        </Section>
        <Text style={text}>
          To get started, you need to set your own password. Click the button below to create your password:
        </Text>
        <Link
          href={resetLink}
          target="_blank"
          style={button}
        >
          Set Your Password
        </Link>
        <Text style={text}>
          Or copy and paste this link into your browser:
        </Text>
        <Text style={link}>{resetLink}</Text>
        <Text style={text}>
          This link will expire in 24 hours for security reasons.
        </Text>
        <Text style={text}>
          Once you've set your password, you can log in at:
        </Text>
        <Link
          href={`${appUrl}/auth`}
          target="_blank"
          style={link}
        >
          {appUrl}/auth
        </Link>
        <Text style={footer}>
          If you didn't expect this email, please contact support immediately.
        </Text>
      </Container>
    </Body>
  </Html>
);

export default WelcomeEmail;

const main = {
  backgroundColor: '#f6f9fc',
  fontFamily:
    '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Ubuntu,sans-serif',
};

const container = {
  backgroundColor: '#ffffff',
  margin: '0 auto',
  padding: '20px 0 48px',
  marginBottom: '64px',
  borderRadius: '8px',
  boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
};

const h1 = {
  color: '#1a1a1a',
  fontSize: '28px',
  fontWeight: 'bold',
  margin: '40px 0 20px',
  padding: '0 40px',
};

const text = {
  color: '#525252',
  fontSize: '16px',
  lineHeight: '26px',
  margin: '16px 0',
  padding: '0 40px',
};

const infoBox = {
  backgroundColor: '#f8fafc',
  borderRadius: '6px',
  padding: '16px 24px',
  margin: '24px 40px',
  border: '1px solid #e5e7eb',
};

const infoText = {
  color: '#1a1a1a',
  fontSize: '15px',
  lineHeight: '24px',
  margin: '8px 0',
};

const button = {
  backgroundColor: '#000000',
  borderRadius: '6px',
  color: '#ffffff',
  fontSize: '16px',
  fontWeight: 'bold',
  textDecoration: 'none',
  textAlign: 'center' as const,
  display: 'block',
  width: '200px',
  padding: '12px 0',
  margin: '24px 40px',
};

const link = {
  color: '#2563eb',
  fontSize: '14px',
  textDecoration: 'underline',
  padding: '0 40px',
  wordBreak: 'break-all' as const,
};

const footer = {
  color: '#8898aa',
  fontSize: '12px',
  lineHeight: '16px',
  margin: '32px 0 0',
  padding: '0 40px',
};
