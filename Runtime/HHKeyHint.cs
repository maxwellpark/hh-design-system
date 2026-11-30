using UnityEngine.UIElements;

namespace HootonHeroics.DesignSystem
{
    /// A key cap for input prompts ("Press [E] to open"). A game sets Pressed while the key is held, and the cap
    /// sinks. Not focusable: it's a prompt, not a control.
    /// UXML: <hh:HHKeyHint key="E" />
    [UxmlElement]
    public partial class HHKeyHint : Label
    {
        public const string UssClassName = "hh-key-hint";
        public const string PressedUssClassName = UssClassName + "--pressed";

        public HHKeyHint()
        {
            AddToClassList(UssClassName);
            pickingMode = PickingMode.Ignore;
        }

        public HHKeyHint(string key) : this()
        {
            Key = key;
        }

        /// The key's name on the cap, the label's text by another name; in UXML, key wins over text if both are set.
        [UxmlAttribute]
        public string Key
        {
            get => text;
            set => text = value;
        }

        /// Sinks the cap while the key is held.
        [UxmlAttribute]
        public bool Pressed
        {
            get => ClassListContains(PressedUssClassName);
            set => EnableInClassList(PressedUssClassName, value);
        }
    }
}
