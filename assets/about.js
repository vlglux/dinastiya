// При открытии из папки Chrome может показать соседний PDF вместо скачивания.
if (location.protocol === 'file:') {
  const source = document.createElement('script');
  source.src = 'files/resume-download.js';
  source.onload = () => {
    if (window.localResumeDownloadUrl) {
      document.querySelector('[download="resume.pdf"]').href = window.localResumeDownloadUrl;
    }
  };
  document.head.append(source);
}
