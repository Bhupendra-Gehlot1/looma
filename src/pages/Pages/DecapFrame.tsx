import PageHeader from '@/components/PageHeader';

/**
 * The page editor: Decap CMS, in a frame so its own styles stay out of the Looma shell.
 * Saving opens a pull request on GitHub; once its checks pass, Publish merges it. See src/decap.
 */
export default function DecapFrame() {
  return (
    <>
      <PageHeader
        title="Page editor"
        subtitle="Pick a page type, write, and publish. Save runs the checks on GitHub; Publish becomes available when they pass and puts the page live."
      />
      <iframe
        title="Page editor"
        src="/decap/"
        className="h-[calc(100vh-14rem)] min-h-[560px] w-full rounded-lg border bg-white"
      />
    </>
  );
}
