using NUnit.Framework;
using UnityEngine;
using UnityEngine.UIElements;
using PointerType = UnityEngine.UIElements.PointerType;

namespace HootonHeroics.DesignSystem.Tests
{
    public class TooltipTests
    {
        private static (VisualElement layer, VisualElement target, HHTooltip tooltip) Setup(string text, string targetTooltip = null)
        {
            var layer = new VisualElement();
            var target = new VisualElement { tooltip = targetTooltip };
            layer.Add(target);
            var tooltip = new HHTooltip(text) { Layer = layer };
            target.AddManipulator(tooltip);
            return (layer, target, tooltip);
        }

        [Test]
        public void ShowAddsAStyledLabelToTheLayerAndHideRemovesIt()
        {
            var (layer, _, tooltip) = Setup("Settings");

            tooltip.Show();
            Assert.That(tooltip.IsShowing, Is.True);
            Assert.That(tooltip.Label.parent, Is.SameAs(layer));
            Assert.That(tooltip.Label.text, Is.EqualTo("Settings"));
            Assert.That(tooltip.Label.ClassListContains(HHTooltip.UssClassName), Is.True);

            tooltip.Hide();
            Assert.That(tooltip.IsShowing, Is.False);
        }

        [Test]
        public void FallsBackToTheTargetsTooltipAndShowsNothingWithoutText()
        {
            var (_, _, fromTarget) = Setup(null, "From target");
            Assert.That(fromTarget.Text, Is.EqualTo("From target"));

            var (_, _, empty) = Setup(null);
            empty.Show();
            Assert.That(empty.IsShowing, Is.False);
        }

        [Test]
        public void RemovingTheManipulatorHidesTheLabel()
        {
            var (_, target, tooltip) = Setup("Bye");
            tooltip.Show();

            target.RemoveManipulator(tooltip);
            Assert.That(tooltip.IsShowing, Is.False);
        }

        [Test]
        public void AFingerOrAPenHoldsWhereAMouseHovers()
        {
            Assert.That(HHTooltip.IsFinger(PointerType.touch), Is.True);
            Assert.That(HHTooltip.IsFinger(PointerType.pen), Is.True);
            Assert.That(HHTooltip.IsFinger(PointerType.mouse), Is.False);

            var (_, target, tooltip) = Setup("Settings");
            tooltip.ShowHeld(PointerId.touchPointerIdBase);
            Assert.That(tooltip.IsShowing, Is.True);
            Assert.That(target.HasPointerCapture(PointerId.touchPointerIdBase), Is.False);
        }

        [Test]
        public void TheLayerIsTheTopmostAncestorWithoutAPanel()
        {
            var document = new VisualElement();
            var card = new VisualElement();
            var target = new VisualElement();
            document.Add(card);
            card.Add(target);

            Assert.That(HHTooltip.TopLevel(target), Is.SameAs(document));
        }

        [Test]
        public void IconButtonsCarryATooltipForTheirLabel()
        {
            var button = new HHIconButton(null, "Settings", null);
            var layer = new VisualElement();
            layer.Add(button);
            button.Tooltip.Layer = layer;

            button.Tooltip.Show();
            Assert.That(button.Tooltip.Label.text, Is.EqualTo("Settings"));
            Assert.That(button.Tooltip.Label.parent, Is.SameAs(layer));
        }

        [Test]
        public void PlacementGoesBelowLeftWhenThereIsRoom()
        {
            var area = new Rect(0, 0, 800, 600);
            var at = HHTooltip.Place(new Rect(100, 100, 40, 20), new Vector2(120, 24), area);
            Assert.That(at, Is.EqualTo(new Vector2(100, 120 + HHTooltip.Gap)));
        }

        [Test]
        public void PlacementFlipsAboveAtTheBottomAndShiftsLeftAtTheRight()
        {
            var area = new Rect(0, 0, 800, 600);
            var size = new Vector2(120, 24);

            var bottom = HHTooltip.Place(new Rect(100, 570, 40, 20), size, area);
            Assert.That(bottom, Is.EqualTo(new Vector2(100, 570 - HHTooltip.Gap - 24)), "above the target");

            var right = HHTooltip.Place(new Rect(760, 100, 40, 20), size, area);
            Assert.That(right, Is.EqualTo(new Vector2(800 - 120, 120 + HHTooltip.Gap)), "its right edge on the area's");

            var corner = HHTooltip.Place(new Rect(760, 570, 40, 20), size, area);
            Assert.That(corner, Is.EqualTo(new Vector2(680, 570 - HHTooltip.Gap - 24)), "both");
        }

        [Test]
        public void PlacementStaysBelowWithNoRoomAboveAndNeverPastTheLeftEdge()
        {
            var area = new Rect(0, 0, 100, 40);
            var at = HHTooltip.Place(new Rect(10, 10, 20, 20), new Vector2(300, 24), area);
            Assert.That(at, Is.EqualTo(new Vector2(0, 30 + HHTooltip.Gap)), "below, since above doesn't fit, and at the left edge");

            var unlaid = HHTooltip.Place(new Rect(700, 500, 40, 20), new Vector2(120, 24), Rect.zero);
            Assert.That(unlaid, Is.EqualTo(new Vector2(700, 520 + HHTooltip.Gap)), "an area with no size leaves it below-left");
        }
    }
}
