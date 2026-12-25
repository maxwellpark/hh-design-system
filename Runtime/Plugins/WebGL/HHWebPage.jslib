mergeInto(LibraryManager.library, {
  HHWebPageMarkReady: function () {
    document.documentElement.dataset.ready = "1";
  }
});
