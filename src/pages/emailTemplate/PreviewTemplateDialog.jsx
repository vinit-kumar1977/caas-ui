import { useState } from 'react';
import { Eye } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import EmailPreview from './EmailPreview';

// getValues comes from DynamicForm's leadingActions, so the preview reflects unsaved edits
const PreviewTemplateDialog = ({ getValues }) => {
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState({ subject: '', content: '' });

  const handleOpenChange = (nextOpen) => {
    if (nextOpen) {
      const values = getValues();
      setPreview({ subject: values.subject || '', content: values.body || '' });
    }
    setOpen(nextOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={<Button type="button" variant="outline" className="w-full" />}
      >
        <Eye size={14} /> Preview
      </DialogTrigger>

      <DialogContent className="sm:max-w-2xl gap-3">
        <DialogHeader>
          <DialogTitle>Template Preview</DialogTitle>
          <DialogDescription>This is how the subject and content will look in the email.</DialogDescription>
        </DialogHeader>

        <EmailPreview subject={preview.subject} content={preview.content} contentHeight="h-80" />
      </DialogContent>
    </Dialog>
  );
};

export default PreviewTemplateDialog;
