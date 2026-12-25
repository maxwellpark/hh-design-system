#if UNITY_WEBGL && !UNITY_EDITOR
using System.Runtime.InteropServices;
#endif

namespace HootonHeroics.DesignSystem
{
    /// A web build's word to the page it runs in.
    public static class HHWebPage
    {
#if UNITY_WEBGL && !UNITY_EDITOR
        [DllImport("__Internal")]
        private static extern void HHWebPageMarkReady();
#endif

        /// Call once the first screen can be used. shipwright's `web-check --ready-marker` waits for it; elsewhere than on the web it does nothing.
        public static void MarkReady()
        {
#if UNITY_WEBGL && !UNITY_EDITOR
            HHWebPageMarkReady();
#endif
        }
    }
}
