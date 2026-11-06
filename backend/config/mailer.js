const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: process.env.SMTP_SECURE === "true",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
});

/*
====================================================
REGISTRATION / WELCOME EMAIL
====================================================
*/

const sendRegistrationEmail = async ({
  name,
  email,
  role,
  password,
}) => {
  const loginUrl = `${process.env.CLIENT_URL}/login`;

  const mailOptions = {
    from: `"MediCare Hospital" <${process.env.SMTP_USER}>`,
    to: email,
    subject: "Welcome to MediCare Hospital - Your Account Details",

    text: `
Hello ${name},

Welcome to MediCare Hospital!

Your MediCare account has been created successfully.

Account Details
----------------
Name: ${name}
Email: ${email}
Role: ${role}
Password: ${password}

You can login here:
${loginUrl}

Please keep your account credentials safe.

Regards,
MediCare Hospital
`,

    html: `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Welcome to MediCare</title>
</head>

<body style="margin:0;padding:0;background:#f3f6fa;font-family:Arial,Helvetica,sans-serif;">

<div style="
  max-width:600px;
  margin:40px auto;
  background:white;
  border-radius:16px;
  overflow:hidden;
  box-shadow:0 5px 20px rgba(0,0,0,0.08);
">

  <div style="
    background:#2563eb;
    padding:30px;
    text-align:center;
    color:white;
  ">

    <h1 style="margin:0;">
      MediCare Hospital
    </h1>

    <p style="margin:8px 0 0;opacity:.9;">
      Hospital Management & Healthcare Platform
    </p>

  </div>

  <div style="padding:35px;">

    <h2 style="color:#111827;margin-top:0;">
      Welcome to MediCare!
    </h2>

    <p style="
      color:#4b5563;
      font-size:15px;
      line-height:1.6;
    ">
      Hello <strong>${name}</strong>,
    </p>

    <p style="
      color:#4b5563;
      font-size:15px;
      line-height:1.6;
    ">
      Your MediCare Hospital account has been created successfully.
      You can use the account details below to login.
    </p>

    <div style="
      background:#f8fafc;
      border:1px solid #e5e7eb;
      border-radius:10px;
      padding:20px;
      margin:25px 0;
    ">

      <p style="margin:0 0 10px;color:#374151;">
        <strong>Name:</strong> ${name}
      </p>

      <p style="margin:0 0 10px;color:#374151;">
        <strong>Email:</strong> ${email}
      </p>

      <p style="margin:0 0 10px;color:#374151;">
        <strong>Role:</strong> ${role}
      </p>

      <p style="margin:0;color:#374151;">
        <strong>Password:</strong> ${password}
      </p>

    </div>

    <div style="
      text-align:center;
      margin:30px 0;
    ">

      <a
        href="${loginUrl}"
        style="
          display:inline-block;
          background:#2563eb;
          color:white;
          text-decoration:none;
          padding:14px 30px;
          border-radius:8px;
          font-weight:bold;
        "
      >
        Login to MediCare
      </a>

    </div>

    <p style="
      color:#6b7280;
      font-size:13px;
      line-height:1.6;
    ">
      Please keep these credentials safe and do not share them with anyone.
    </p>

  </div>

  <div style="
    background:#f8fafc;
    border-top:1px solid #e5e7eb;
    padding:20px;
    text-align:center;
  ">

    <p style="
      margin:0;
      color:#6b7280;
      font-size:12px;
    ">
      © ${new Date().getFullYear()} MediCare Hospital
    </p>

    <p style="
      margin:5px 0 0;
      color:#9ca3af;
      font-size:11px;
    ">
      This is an automated email.
    </p>

  </div>

</div>

</body>
</html>
`,
  };

  return transporter.sendMail(mailOptions);
};


/*
====================================================
PASSWORD RESET EMAIL
====================================================
*/

const sendPasswordResetEmail = async (email, resetLink) => {
  const mailOptions = {
    from: `"MediCare Hospital" <${process.env.SMTP_USER}>`,
    to: email,
    subject: "MediCare Hospital - Reset Your Password",

    text: `
Hello,

We received a request to reset your MediCare Hospital account password.

Click the link below to reset your password:

${resetLink}

This password reset link will expire in 15 minutes.

If you did not request a password reset, you can safely ignore this email.

Regards,
MediCare Hospital
`,

    html: `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Reset Password - MediCare</title>
</head>

<body style="
  margin:0;
  padding:0;
  background:#f3f6fa;
  font-family:Arial,Helvetica,sans-serif;
">

<div style="
  max-width:600px;
  margin:40px auto;
  background:white;
  border-radius:16px;
  overflow:hidden;
  box-shadow:0 5px 20px rgba(0,0,0,0.08);
">

  <div style="
    background:#2563eb;
    padding:30px;
    text-align:center;
    color:white;
  ">

    <h1 style="margin:0;">
      MediCare Hospital
    </h1>

    <p style="margin:8px 0 0;opacity:.9;">
      Hospital Management & Healthcare Platform
    </p>

  </div>

  <div style="padding:35px;">

    <h2 style="
      color:#111827;
      margin-top:0;
    ">
      Reset Your Password
    </h2>

    <p style="
      color:#4b5563;
      font-size:15px;
      line-height:1.6;
    ">
      We received a request to reset your MediCare Hospital account password.
    </p>

    <p style="
      color:#4b5563;
      font-size:15px;
      line-height:1.6;
    ">
      Click the button below to create a new password.
    </p>

    <div style="
      text-align:center;
      margin:30px 0;
    ">

      <a
        href="${resetLink}"
        style="
          display:inline-block;
          background:#2563eb;
          color:white;
          text-decoration:none;
          padding:14px 30px;
          border-radius:8px;
          font-weight:bold;
        "
      >
        Reset Password
      </a>

    </div>

    <div style="
      background:#fff7ed;
      border:1px solid #fed7aa;
      border-radius:10px;
      padding:15px;
      margin-top:25px;
    ">

      <p style="
        margin:0;
        color:#9a3412;
        font-size:13px;
        line-height:1.6;
      ">
        This password reset link will expire in
        <strong>15 minutes</strong>.
      </p>

    </div>

    <p style="
      color:#6b7280;
      font-size:13px;
      line-height:1.6;
      margin-top:25px;
    ">
      If you did not request a password reset, you can safely ignore this
      email. Your password will remain unchanged.
    </p>

  </div>

  <div style="
    background:#f8fafc;
    border-top:1px solid #e5e7eb;
    padding:20px;
    text-align:center;
  ">

    <p style="
      margin:0;
      color:#6b7280;
      font-size:12px;
    ">
      © ${new Date().getFullYear()} MediCare Hospital
    </p>

    <p style="
      margin:5px 0 0;
      color:#9ca3af;
      font-size:11px;
    ">
      This is an automated email.
    </p>

  </div>

</div>

</body>
</html>
`,
  };

  return transporter.sendMail(mailOptions);
};


/*
====================================================
EXPORTS
====================================================
*/

module.exports = {
  transporter,
  sendRegistrationEmail,
  sendPasswordResetEmail,
};