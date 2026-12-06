import { Container, Sprite } from 'pixi.js';
import gsap from 'gsap';
import { BLINK, HAND_PIVOT, HOST, STAFF_PIVOT } from '~/constants/layout';

function joint(texture, pivot, width, height) {
	const holder = new Container();
	holder.position.set(pivot.x - width / 2, pivot.y - height);
	const sprite = new Sprite({ texture });
	sprite.position.set(-pivot.x, -pivot.y);
	holder.addChild(sprite);
	return holder;
}

export function createHost(textures, dot, reduced) {
	const root = new Container();
	root.position.set(HOST.x, HOST.y);

	const width = textures['dwarf-body'].width;
	const height = textures['dwarf-body'].height;

	const ground = new Container();
	ground.scale.set(HOST.scale);
	const pool = new Sprite({ texture: dot, anchor: 0.5, tint: 0x9a7650, alpha: 0.4, blendMode: 'add' });
	pool.position.set(40, -16);
	pool.scale.set(8, 1.5);
	const cast = new Sprite({ texture: dot, anchor: 0.5, tint: 0x000000, alpha: 0.5 });
	cast.position.set(230, -12);
	cast.scale.set(7.5, 0.55);
	const contact = new Sprite({ texture: dot, anchor: 0.5, tint: 0x000000, alpha: 1 });
	contact.position.set(19, -15);
	contact.scale.set(4.1, 0.34);
	const tip = new Sprite({ texture: dot, anchor: 0.5, tint: 0x000000, alpha: 0.75 });
	tip.position.set(-242, -14);
	tip.scale.set(0.75, 0.22);
	ground.addChild(pool, cast, contact, tip);

	const body = new Container();
	const figure = new Sprite({ texture: textures['dwarf-body'], anchor: { x: 0.5, y: 1 } });
	const staff = joint(textures['dwarf-staff'], STAFF_PIVOT, width, height);
	const hand = joint(textures['dwarf-hand'], HAND_PIVOT, width, height);
	const blink = new Sprite({ texture: textures.blink, visible: false });
	blink.position.set(BLINK.x - width / 2, BLINK.y - height);
	body.addChild(figure, staff, hand, blink);
	root.addChild(ground, body);

	const pose = { lean: 0, lift: 0, shake: 0, breath: 1, shown: 0, offset: 60, staff: 0, staffLift: 0, hand: 0 };
	let time = Math.random() * 10;
	let nextBlink = 1.5;
	let nextTap = 4;
	let busy = false;

	function doBlink() {
		blink.visible = true;
		gsap.delayedCall(0.12, () => {
			blink.visible = false;
		});
		if (Math.random() < 0.25) {
			gsap.delayedCall(0.3, () => {
				blink.visible = true;
				gsap.delayedCall(0.1, () => {
					blink.visible = false;
				});
			});
		}
	}

	function tap() {
		gsap
			.timeline()
			.to(pose, { hand: 0.07, duration: 0.12, ease: 'power2.out' })
			.to(pose, { hand: 0, duration: 0.14, ease: 'power2.in' })
			.to(pose, { hand: 0.07, duration: 0.12, ease: 'power2.out' })
			.to(pose, { hand: 0, duration: 0.18, ease: 'bounce.out' });
	}

	function update(seconds, brightness) {
		time += seconds;
		nextBlink -= seconds;
		if (nextBlink <= 0) {
			nextBlink = 2 + Math.random() * 4;
			doBlink();
		}
		nextTap -= seconds;
		if (nextTap <= 0) {
			nextTap = 5 + Math.random() * 5;
			if (!busy) tap();
		}

		const breath = Math.sin(time * 1.9) * pose.breath;
		body.scale.set(HOST.scale * (1 - breath * 0.004), HOST.scale * (1 + breath * 0.011));
		body.rotation = pose.lean + Math.sin(time * 0.6) * 0.006 + Math.sin(time * 18) * pose.shake * 0.03;
		staff.rotation = pose.staff + Math.sin(time * 0.8) * 0.008;
		staff.y = STAFF_PIVOT.y - height + pose.staffLift;
		hand.rotation = pose.hand + Math.sin(time * 1.9) * 0.01;
		root.position.set(HOST.x + pose.offset, HOST.y - pose.lift);
		root.alpha = pose.shown;
		ground.y = pose.lift;
		const air = Math.max(0, 1 - pose.lift / 70);
		ground.alpha = 0.45 + air * 0.55;
		contact.scale.set(4.1 * (0.75 + air * 0.25), 0.34);
		tip.alpha = 0.75 * Math.max(0, 1 + pose.staffLift / 30);
		tip.x = -242 - Math.sin(staff.rotation) * 668;

		const light = Math.max(0.55, Math.min(1, brightness + 0.35)) * (0.25 + pose.shown * 0.75);
		const value = Math.round(light * 255);
		body.tint = (value << 16) | (value << 8) | value;
	}

	function enter() {
		return gsap.to(pose, { shown: 1, offset: 0, duration: 1.2, ease: 'power3.out' });
	}

	function lookAt(x) {
		const reach = Math.max(0, Math.min(1, (HOST.x - x - 700) / 500));
		gsap.to(pose, { lean: -0.01 - reach * 0.03, staff: -0.03 - reach * 0.09, duration: 0.6, ease: 'power2.out', overwrite: 'auto' });
	}

	function lookAway() {
		gsap.to(pose, { lean: 0, staff: 0, duration: 0.6, ease: 'power2.inOut', overwrite: 'auto' });
	}

	function relax() {
		busy = false;
		gsap.to(pose, { lean: 0, staff: 0, hand: 0, staffLift: 0, duration: 0.8, ease: 'power2.inOut', overwrite: 'auto' });
	}

	function cheer() {
		busy = true;
		gsap
			.timeline()
			.to(pose, { staffLift: -22, staff: -0.02, duration: 0.16, ease: 'power2.out' })
			.to(pose, { staffLift: 0, duration: 0.1, ease: 'power3.in' })
			.to(pose, { lift: 26, duration: 0.18, ease: 'power2.out' }, 0.05)
			.to(pose, { lift: 0, duration: 0.4, ease: 'bounce.out' }, 0.23)
			.to(pose, { hand: 0.6, duration: 0.22, ease: 'back.out(2)' }, 0.1)
			.to(pose, { hand: 0.35, duration: 0.16, ease: 'power1.inOut' })
			.to(pose, { hand: 0.62, duration: 0.16, ease: 'power1.inOut' })
			.to(pose, { lift: 14, duration: 0.14, ease: 'power2.out' }, 0.7)
			.to(pose, { lift: 0, duration: 0.3, ease: 'bounce.out' }, 0.84)
			.to(pose, { hand: 0, duration: 0.5, ease: 'bounce.out' }, 1.3);
		gsap.delayedCall(0.2, doBlink);
	}

	function sigh() {
		busy = true;
		const tl = gsap.timeline();
		if (!reduced) tl.to(pose, { shake: 1, duration: 0.15 }).to(pose, { shake: 0, duration: 0.9, ease: 'power2.in' });
		tl.to(pose, { lift: -6, duration: 0.4, ease: 'sine.inOut', yoyo: true, repeat: 1 }, 0.2);
		tl.to(pose, { staff: 0.045, hand: -0.06, duration: 0.7, ease: 'power2.inOut' }, 0.2);
	}

	return { root, update, enter, lookAt, lookAway, relax, cheer, sigh };
}
