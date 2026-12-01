import { stripEmailCodeFence } from './emailTemplateUtils';

// Read-only preview of an email: optional recipient, subject and rendered HTML content
const EmailPreview = ({ to, subject, content, showTo = false, contentHeight = "h-48" }) => {
  const cleanContent = stripEmailCodeFence(content);

  return (
  <div className="flex flex-col gap-2 rounded-md border border-border bg-muted/30 p-3">
    <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Preview</span>

    {showTo && (
      <div className="text-sm">
        <span className="text-muted-foreground">To: </span>
        <span className="text-foreground break-all">{to || '-'}</span>
      </div>
    )}

    <div className="text-sm">
      <span className="text-muted-foreground">Subject: </span>
      <span className="text-foreground break-words">{subject || '-'}</span>
    </div>

    <div className="flex flex-col gap-1">
      <span className="text-sm text-muted-foreground">Content:</span>
      {cleanContent ? (
        <iframe
          title="Email content preview"
          sandbox=""
          srcDoc={cleanContent}
          className={`${contentHeight} w-full rounded border border-border bg-white`}
        />
      ) : (
        <span className="text-sm text-foreground">-</span>
      )}
    </div>
  </div>
  );
};

export default EmailPreview;
