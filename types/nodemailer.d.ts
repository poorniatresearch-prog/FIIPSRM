declare module "nodemailer" {
  type MailOptions = {
    from: string;
    to: string;
    subject: string;
    text: string;
  };

  type Transporter = {
    sendMail(options: MailOptions): Promise<unknown>;
  };

  type TransportOptions = {
    service: string;
    auth: {
      user: string;
      pass: string;
    };
  };

  const nodemailer: {
    createTransport(options: TransportOptions): Transporter;
  };

  export default nodemailer;
}
