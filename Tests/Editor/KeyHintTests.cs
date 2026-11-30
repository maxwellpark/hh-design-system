using NUnit.Framework;
using UnityEditor;
using UnityEngine.UIElements;

namespace HootonHeroics.DesignSystem.Tests
{
    public class KeyHintTests
    {
        private const string Fixture = "Packages/com.hootonheroics.designsystem/Tests/Editor/Fixtures/controls.uxml";

        [Test]
        public void KeyHintCarriesItsClassShowsItsKeyAndTakesNoInput()
        {
            var hint = new HHKeyHint("E");

            Assert.That(hint.ClassListContains(HHKeyHint.UssClassName), Is.True);
            Assert.That(hint.text, Is.EqualTo("E"));
            Assert.That(hint.Key, Is.EqualTo("E"));
            Assert.That(hint.focusable, Is.False);
            Assert.That(hint.pickingMode, Is.EqualTo(PickingMode.Ignore));
        }

        [Test]
        public void PressedSinksTheCapAndReleasingRestoresIt()
        {
            var hint = new HHKeyHint("Space");

            Assert.That(hint.Pressed, Is.False);
            hint.Pressed = true;
            Assert.That(hint.ClassListContains(HHKeyHint.PressedUssClassName), Is.True);
            Assert.That(hint.Pressed, Is.True);
            hint.Pressed = false;
            Assert.That(hint.ClassListContains(HHKeyHint.PressedUssClassName), Is.False);
        }

        [Test]
        public void UxmlKeyAndPressedApply()
        {
            var root = AssetDatabase.LoadAssetAtPath<VisualTreeAsset>(Fixture).Instantiate();
            var hint = root.Q<HHKeyHint>("key-hint");

            Assert.That(hint.text, Is.EqualTo("E"));
            Assert.That(hint.Pressed, Is.True);
        }
    }
}
