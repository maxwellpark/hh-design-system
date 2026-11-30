using UnityEngine.UIElements;

namespace HootonHeroics.DesignSystem
{
    /// A section of settings that opens and closes under a header. Its header toggle takes focus, which Foldout
    /// passes on to it, so the focus ring sits on the header.
    /// UXML: <hh:HHFoldout text="Advanced" value="false"><hh:HHToggle label="Vsync" /></hh:HHFoldout>
    [UxmlElement]
    public partial class HHFoldout : Foldout
    {
        public const string UssClassName = "hh-foldout";

        public HHFoldout()
        {
            AddToClassList(UssClassName);
        }
    }
}
