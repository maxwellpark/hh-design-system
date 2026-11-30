using NUnit.Framework;
using UnityEditor;
using UnityEngine.UIElements;

namespace HootonHeroics.DesignSystem.Tests
{
    public class FoldoutTests
    {
        private const string Fixture = "Packages/com.hootonheroics.designsystem/Tests/Editor/Fixtures/controls.uxml";

        [Test]
        public void FoldoutCarriesItsClassAndItsHeaderTakesFocus()
        {
            var foldout = new HHFoldout { text = "Advanced" };
            var header = foldout.Q<Toggle>(className: Foldout.toggleUssClassName);

            Assert.That(foldout.ClassListContains(HHFoldout.UssClassName), Is.True);
            Assert.That(header, Is.Not.Null);
            Assert.That(header.parent, Is.SameAs(foldout), "the header is the foldout's own child, where the :focus rule looks for it");
            Assert.That(header.focusable, Is.True);
            Assert.That(foldout.delegatesFocus, Is.True, "focusing the foldout focuses its header");
        }

        [Test]
        public void ChildrenGoInTheContentWhichClosesWithTheValue()
        {
            var foldout = new HHFoldout { text = "Advanced" };
            var toggle = new HHToggle { label = "Vsync" };
            foldout.Add(toggle);

            Assert.That(toggle.parent, Is.SameAs(foldout.contentContainer));
            foldout.value = false;
            Assert.That(foldout.contentContainer.style.display.value, Is.EqualTo(DisplayStyle.None));
            foldout.value = true;
            Assert.That(foldout.contentContainer.style.display.value, Is.EqualTo(DisplayStyle.Flex));
        }

        [Test]
        public void UxmlTextValueAndChildrenApply()
        {
            var root = AssetDatabase.LoadAssetAtPath<VisualTreeAsset>(Fixture).Instantiate();
            var foldout = root.Q<HHFoldout>("foldout");

            Assert.That(foldout.text, Is.EqualTo("Advanced"));
            Assert.That(foldout.value, Is.False);
            Assert.That(foldout.contentContainer.Q<HHToggle>("foldout-toggle"), Is.Not.Null);
        }
    }
}
