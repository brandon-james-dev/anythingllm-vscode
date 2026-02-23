export default function OfflineBanner({ online }: { online: boolean }) {
  if (online) return null;
  return (
    <div id="offlineBanner">
      AnythingLLM is not running.
    </div>
  );
}