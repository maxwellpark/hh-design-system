using NUnit.Framework;
using UnityEditor;
using UnityEngine.UIElements;

namespace HootonHeroics.DesignSystem.Tests
{
    public class ProgressVariantTests
    {
        private const string Fixture = "Packages/com.hootonheroics.designsystem/Tests/Editor/Fixtures/controls.uxml";

        [Test]
        public void ProgressBarIsTealUntilGivenAnotherTone()
        {
            var bar = new HHProgressBar();
            Assert.That(bar.Tone, Is.EqualTo(HHTone.Teal));
            Assert.That(bar.ClassListContains(HHProgressBar.PinkUssClassName), Is.False);

            bar.Tone = HHTone.Pink;
            Assert.That(bar.ClassListContains(HHProgressBar.PinkUssClassName), Is.True);

            bar.Tone = HHTone.Teal;
            Assert.That(bar.ClassListContains(HHProgressBar.PinkUssClassName), Is.False);
        }

        [Test]
        public void SegmentedBarBuildsOneChildPerSegment()
        {
            var bar = new HHSegmentedBar { Segments = 6 };
            Assert.That(bar.childCount, Is.EqualTo(6));

            bar.Segments = 2;
            Assert.That(bar.childCount, Is.EqualTo(2));

            bar.Segments = 0;
            Assert.That(bar.Segments, Is.EqualTo(1));
            bar.Segments = 500;
            Assert.That(bar.Segments, Is.EqualTo(HHSegmentedBar.MaxSegments));
        }

        [Test]
        public void SegmentedBarFillsFromTheStartAndClamps()
        {
            var bar = new HHSegmentedBar { Segments = 4, Filled = 3 };
            Assert.That(bar[2].ClassListContains(HHSegmentedBar.FilledUssClassName), Is.True);
            Assert.That(bar[3].ClassListContains(HHSegmentedBar.FilledUssClassName), Is.False);

            bar.Segments = 2;
            Assert.That(bar.Filled, Is.EqualTo(2));

            bar.Filled = -1;
            Assert.That(bar.Filled, Is.EqualTo(0));
        }

        [Test]
        public void FilledSetBeforeSegmentsSurvivesTheGrowth()
        {
            var bar = new HHSegmentedBar { Filled = 8, Segments = 10 };
            Assert.That(bar.Filled, Is.EqualTo(8));
        }

        [Test]
        public void UxmlAttributesReachTheVariants()
        {
            var root = AssetDatabase.LoadAssetAtPath<VisualTreeAsset>(Fixture).Instantiate();

            Assert.That(root.Q<HHProgressBar>("pink-progress").Tone, Is.EqualTo(HHTone.Pink));
            var health = root.Q<HHSegmentedBar>("health");
            Assert.That(health.Segments, Is.EqualTo(4));
            Assert.That(health.Filled, Is.EqualTo(3));
            Assert.That(health.ClassListContains(HHSegmentedBar.PinkUssClassName), Is.True);
            Assert.That(root.Q<HHSegmentedBar>("ammo").Filled, Is.EqualTo(8));
        }

        [Test]
        public void TheBandEntersFromTheLeftAndLeavesOnTheRight()
        {
            Assert.That(HHProgressBar.BandLeftPercent(0f), Is.EqualTo(-HHProgressBar.BandPercent).Within(0.001f));
            Assert.That(HHProgressBar.BandLeftPercent(0.5f), Is.EqualTo(35f).Within(0.001f));
            Assert.That(HHProgressBar.BandLeftPercent(1.5f), Is.EqualTo(35f).Within(0.001f), "phases wrap");
        }

        [Test]
        public void IndeterminateSwapsTheFillForTheBandAndMovesIt()
        {
            var bar = new HHProgressBar();
            var host = bar.Band.parent;
            Assert.That(host.ClassListContains(HHProgressBar.BandHostUssClassName), Is.True);
            Assert.That(host.parent.ClassListContains(AbstractProgressBar.backgroundUssClassName), Is.True);
            Assert.That(host.Q(className: AbstractProgressBar.titleContainerUssClassName), Is.Null, "the clipping host holds only the band, never the title");

            bar.AdvanceBand(0.7f);
            Assert.That(bar.Phase, Is.EqualTo(0f), "a bar showing its value doesn't move the band");

            bar.Indeterminate = true;
            Assert.That(bar.ClassListContains(HHProgressBar.IndeterminateUssClassName), Is.True);
            bar.AdvanceBand(HHProgressBar.CycleSeconds / 2f);
            Assert.That(bar.Phase, Is.EqualTo(0.5f).Within(0.001f));
            bar.AdvanceBand(HHProgressBar.CycleSeconds);
            Assert.That(bar.Phase, Is.EqualTo(0.5f).Within(0.001f), "a whole cycle comes back round");
        }

        [Test]
        public void ReducedMotionHoldsTheBandInTheMiddle()
        {
            var root = new VisualElement();
            var bar = new HHProgressBar { Indeterminate = true };
            root.Add(bar);
            HHAccessibility.SetReducedMotion(root, true);

            bar.AdvanceBand(0.3f);
            Assert.That(bar.Phase, Is.EqualTo(0.5f));
            bar.AdvanceBand(0.9f);
            Assert.That(bar.Phase, Is.EqualTo(0.5f));
        }
    }
}
