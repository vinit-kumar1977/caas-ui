import { useState } from 'react';
import { Send } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import ButtonLoading from '@/components/common/ButtonLoading';
import { useCreate } from '@/hooks/api';
import EmailPreview from './EmailPreview';
import { stripEmailCodeFence } from './emailTemplateUtils';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// getValues comes from DynamicForm's extraActions, so the preview reflects unsaved edits
const SendTestEmailDialog = ({ getValues }) => {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [touched, setTouched] = useState(false);
  const [preview, setPreview] = useState({ subject: '', content: '' });

  const { mutateAsync: sendTestEmail, isPending } = useCreate(
    '/dynamic-email/send-test',
    'dynamic-email-send-test',
    'Test Email',
    'Test email sent successfully!',
    { disableInvalidate: true }
  );

  const handleOpenChange = (nextOpen) => {
    if (nextOpen) {
      const values = getValues();
      setPreview({ subject: values.subject || '', content: stripEmailCodeFence(values.body || '') });
      setTouched(false);
    }
    setOpen(nextOpen);
  };

  const isEmailValid = EMAIL_REGEX.test(email.trim());
  const hasTemplateContent = !!preview.subject.trim() && !!preview.content.trim();

  const handleSend = async () => {
    setTouched(true);
    if (!isEmailValid || !hasTemplateContent) return;

    try {
      await sendTestEmail({
        body: { email: email.trim(), subject: preview.subject, content: preview.content },
      });
      setOpen(false);
    } catch (error) {
      console.error("Send Test Email Error:", error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={<Button type="button" variant="outline" className="w-full" />}
      >
        <Send size={14} /> Send Test Email
      </DialogTrigger>

      <DialogContent className="sm:max-w-lg gap-3">
        <DialogHeader>
          <DialogTitle>Send Test Email</DialogTitle>
          <DialogDescription>Send this template to an email address to check how it looks.</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="test-email" className="text-sm font-medium text-foreground/90">
            User Email <span className="text-destructive">*</span>
          </label>
          <Input
            id="test-email"
            type="email"
            placeholder="e.g., user@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleSend();
              }
            }}
          />
          {touched && !isEmailValid && (
            <p className="text-xs text-destructive">Please enter a valid email address.</p>
          )}
        </div>

        <EmailPreview showTo to={email.trim()} subject={preview.subject} content={preview.content} />

        {!hasTemplateContent && (
          <p className="text-xs text-destructive">Add a subject and content to the template before sending.</p>
        )}

        <ButtonLoading
          type="button"
          text="Send Email"
          loading={isPending}
          disabled={isPending || !hasTemplateContent}
          onClick={handleSend}
          className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
        />
      </DialogContent>
    </Dialog>
  );
};

export default SendTestEmailDialog;
