import { useEffect, useRef, useState } from 'react'
import Phaser from 'phaser'
import './KiosAnimation.css'

const LANDSCAPE_MAP = { width: 1672, height: 938, image: '/kios-animation-background.png' }
const PORTRAIT_MAP = {
  width: 941,
  height: 1672,
  image: '/kios-animation-background-portrait.png',
  hotspots: [
    [34, 82, 291, 308], [337, 80, 280, 312], [641, 99, 268, 296],
    [34, 390, 288, 275], [345, 390, 266, 275], [628, 390, 278, 275],
    [622, 976, 285, 220], [68, 1199, 243, 202], [350, 1199, 247, 201],
    [635, 1197, 247, 205], [68, 1400, 246, 198], [346, 1400, 255, 198],
    [632, 1398, 258, 202], [336, 976, 254, 220], [70, 959, 224, 233],
  ],
  road: { student: { top: 720, bottom: 750 }, cyclists: [810, 850], cat: { top: 875, bottom: 900 } },
}
const STUDENTS = [
  '/assets/sprites/students/student-male-short-part.png',
  '/assets/sprites/students/student-male-wavy.png',
  '/assets/sprites/students/student-female-ponytail.png',
  '/assets/sprites/students/student-female-bob.png',
]
const STALL_HOTSPOTS = [
  [15, 52, 250, 300], [264, 48, 221, 300], [488, 72, 229, 280], [718, 72, 243, 280], [963, 62, 235, 290], [1200, 58, 213, 290], [1415, 60, 257, 290],
  [470, 624, 196, 307], [666, 625, 185, 305], [851, 615, 211, 315], [1062, 610, 181, 320], [1243, 610, 218, 320], [1461, 610, 211, 320],
  [239, 620, 229, 312], [18, 606, 218, 326],
]
const CAT_MEOW_FRAMES = {
  'black-cat': { x: 590, y: 287, width: 351, height: 468 },
  'orange-cat': { x: 641, y: 336, width: 281, height: 367 },
}
const ROAD_Y_RANGE = {
  student: { top: 380, bottom: 400 },
  cyclists: [460, 520],
  cat: { top: 580, bottom: 600 },
}

function createKiosScene(kiosks, map, onKioskSelect, onLoadProgress, onLoadComplete) {
  return class KiosRoadScene extends Phaser.Scene {
    constructor() { super('kios-road'); this.walkers = []; this.cyclists = []; this.hotspotNodes = []; this.hotspotsReady = false; this.meowContext = null }

    preload() {
      this.load.on('progress', (progress) => onLoadProgress(Math.round(progress * 100)))
      this.load.image('kios-road', map.image)
      STUDENTS.forEach((path, index) => this.load.spritesheet(`student-${index}`, path, { frameWidth: 40, frameHeight: 40 }))
      this.load.spritesheet('black-cat', '/assets/sprites/cats/black-cat.png', { frameWidth: 40, frameHeight: 40 })
      this.load.spritesheet('orange-cat', '/assets/sprites/cats/orange-cat.png', { frameWidth: 40, frameHeight: 40 })
      this.load.image('black-cat-meow', '/assets/sprites/cats/black-cat-meow.png')
      this.load.image('orange-cat-meow', '/assets/sprites/cats/orange-cat-meow.png')
      this.load.spritesheet('student-cyclists', '/assets/sprites/students/student-cyclists.png', { frameWidth: 887, frameHeight: 443 })
    }

    create() {
      this.background = this.add.image(0, 0, 'kios-road').setOrigin(0, 0).setDepth(0)
      Object.entries(CAT_MEOW_FRAMES).forEach(([key, frame]) => {
        this.textures.get(`${key}-meow`).add('pose', 0, frame.x, frame.y, frame.width, frame.height)
      })
      this.applyMapScale()
      this.createHotspots()
      this.createAnimations()
      this.createWalkers()
      this.createCyclists()
      this.scale.on('resize', this.applyMapScale, this)
      this.input.setDefaultCursor('default')
      this.time.delayedCall(100, onLoadComplete)
      this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.meowContext?.close())
    }

    applyMapScale() {
      this.mapScaleX = this.scale.width / map.width
      this.mapScaleY = this.scale.height / map.height
      this.background?.setPosition(0, 0).setDisplaySize(this.scale.width, this.scale.height)
      if (this.hotspotsReady) {
        this.hotspotNodes.forEach((node) => node.destroy())
        this.hotspotNodes = []
        this.createHotspots()
      }
      if (this.walkers.length) {
        this.walkers.forEach((walker) => {
          const scale = walker.isMeowing ? walker.meowScale : walker.baseScale
          walker.sprite
            .setPosition(walker.x * this.mapScaleX, walker.y * this.mapScaleY)
            .setScale(scale * this.mapScaleX, scale * this.mapScaleY)
        })
      }
      this.cyclists.forEach((cyclist) => cyclist.sprite
        .setPosition(cyclist.x * this.mapScaleX, cyclist.y * this.mapScaleY)
        .setScale(cyclist.baseScale * this.mapScaleX, cyclist.baseScale * this.mapScaleY))
    }

    createHotspots() {
      const hotspots = map.hotspots ?? STALL_HOTSPOTS
      kiosks.slice(0, hotspots.length).forEach((kiosk, index) => {
        const [x, y, width, height] = hotspots[index]
        const hitArea = this.add.rectangle((x + width / 2) * this.mapScaleX, (y + height / 2) * this.mapScaleY, width * this.mapScaleX, height * this.mapScaleY, 0xffffff, 0.001)
          .setDepth(5).setInteractive({ useHandCursor: true })
        hitArea.on('pointerover', () => this.input.setDefaultCursor('pointer'))
        hitArea.on('pointerout', () => this.input.setDefaultCursor('default'))
        hitArea.on('pointerup', () => onKioskSelect(kiosk))
        this.hotspotNodes.push(hitArea)
      })
      this.hotspotsReady = true
    }

    createAnimations() {
      const rows = { down: 0, left: 1, right: 2, up: 3 }
      Object.entries(rows).forEach(([direction, row]) => {
        STUDENTS.forEach((_, i) => this.anims.create({
          key: `student-${i}-${direction}`,
          // Match the cat cadence so each foot pose stays readable.
          frames: this.anims.generateFrameNumbers(`student-${i}`, { start: row * 4, end: row * 4 + 3 }),
          frameRate: 6,
          repeat: -1,
        }))
        ;['black-cat', 'orange-cat'].forEach((key) => this.anims.create({ key: `${key}-${direction}`, frames: this.anims.generateFrameNumbers(key, { start: row * 4, end: row * 4 + 3 }), frameRate: 6, repeat: -1 }))
      })
      this.anims.create({ key: 'cyclist-male-ride', frames: this.anims.generateFrameNumbers('student-cyclists', { start: 0, end: 1 }), frameRate: 8, repeat: -1 })
      this.anims.create({ key: 'cyclist-female-ride', frames: this.anims.generateFrameNumbers('student-cyclists', { start: 2, end: 3 }), frameRate: 8, repeat: -1 })
    }

    randomRoadPoint(group) {
      const lanes = map.road ?? ROAD_Y_RANGE
      const lane = group === 'student' ? lanes.student : lanes.cat
      return [Phaser.Math.Between(32, map.width - 32), Phaser.Math.Between(lane.top, lane.bottom)]
    }

    createWalkers() {
      for (let i = 0; i < 6; i += 1) {
        const [x, y] = this.randomRoadPoint('student')
        const studentIndex = i % STUDENTS.length
        const sprite = this.add.sprite(x * this.mapScaleX, y * this.mapScaleY, `student-${studentIndex}`).setOrigin(0.5, 0.88).setScale(2 * this.mapScaleX, 2 * this.mapScaleY).setDepth(20 + y / map.height)
        sprite.play(`student-${studentIndex}-down`)
        this.walkers.push({ sprite, group: 'student', index: studentIndex, direction: 'down', x, y, target: this.randomRoadPoint('student'), speed: 55 + (i % 3) * 8, baseScale: 2 })
      }
      ;['black-cat', 'orange-cat'].forEach((key, i) => {
        const [x, y] = this.randomRoadPoint('cat')
        const sprite = this.add.sprite(x * this.mapScaleX, y * this.mapScaleY, key).setOrigin(0.5, 0.78).setScale(1.05 * this.mapScaleX, 1.05 * this.mapScaleY).setDepth(18 + y / map.height)
        sprite.play(`${key}-down`)
        const walker = { sprite, group: key, index: 0, direction: 'down', x, y, target: this.randomRoadPoint('cat'), speed: 32 + i * 4, isMeowing: false, baseScale: 1.05, meowScale: 42 / Math.max(CAT_MEOW_FRAMES[key].width, CAT_MEOW_FRAMES[key].height) }
        sprite.setInteractive({ useHandCursor: true })
        sprite.on('pointerdown', () => this.startCatMeow(walker))
        sprite.on('pointerover', () => this.input.setDefaultCursor('pointer'))
        sprite.on('pointerout', () => this.input.setDefaultCursor('default'))
        this.walkers.push(walker)
      })
    }

    createCyclists() {
      const lanes = map.road?.cyclists ?? ROAD_Y_RANGE.cyclists
      const riders = [
        { type: 'male', x: 112, direction: 1, lane: 0, speed: 86 },
        { type: 'female', x: map.width - 112, direction: -1, lane: 1, speed: 96 },
      ]
      riders.forEach((rider) => {
        const cyclist = {
          ...rider,
          y: lanes[rider.lane],
          baseScale: 0.18,
        }
        cyclist.sprite = this.add.sprite(cyclist.x * this.mapScaleX, cyclist.y * this.mapScaleY, 'student-cyclists')
          .setOrigin(0.5, 0.88)
          .setScale(cyclist.baseScale * this.mapScaleX, cyclist.baseScale * this.mapScaleY)
          .setFlipX(cyclist.direction < 0)
          .setDepth(19 + cyclist.y / map.height * 5)
        cyclist.sprite.play(`cyclist-${cyclist.type}-ride`)
        this.cyclists.push(cyclist)
      })
    }

    playMeowSound() {
      const AudioContextType = window.AudioContext || window.webkitAudioContext
      if (!AudioContextType) return
      this.meowContext ??= new AudioContextType()
      const context = this.meowContext
      if (context.state === 'suspended') context.resume()

      const now = context.currentTime
      const volume = context.createGain()
      volume.gain.setValueAtTime(0.0001, now)
      volume.gain.exponentialRampToValueAtTime(0.16, now + 0.055)
      volume.gain.setValueAtTime(0.12, now + 0.22)
      volume.gain.exponentialRampToValueAtTime(0.0001, now + 0.82)
      volume.connect(context.destination)

      ;[
        { type: 'triangle', start: 560, peak: 880, end: 390, gain: 1 },
        { type: 'sine', start: 1120, peak: 1760, end: 780, gain: 0.2 },
      ].forEach((tone) => {
        const oscillator = context.createOscillator()
        const partialVolume = context.createGain()
        oscillator.type = tone.type
        oscillator.frequency.setValueAtTime(tone.start, now)
        oscillator.frequency.exponentialRampToValueAtTime(tone.peak, now + 0.14)
        oscillator.frequency.exponentialRampToValueAtTime(tone.end, now + 0.8)
        partialVolume.gain.value = tone.gain
        oscillator.connect(partialVolume)
        partialVolume.connect(volume)
        oscillator.start(now)
        oscillator.stop(now + 0.84)
      })
    }

    startCatMeow(walker) {
      if (walker.isMeowing) return
      walker.isMeowing = true
      const { sprite, group } = walker
      const meowScale = walker.meowScale
      sprite.anims.stop()
      sprite.setTexture(`${group}-meow`, 'pose')
        .setOrigin(0.5, 1)
        .setScale(meowScale * this.mapScaleX, meowScale * this.mapScaleY)
        .setPosition(walker.x * this.mapScaleX, walker.y * this.mapScaleY)
        .setDepth(18 + walker.y / map.height * 5)
      this.playMeowSound()

      this.time.delayedCall(1800, () => {
        if (!sprite.active) return
        walker.isMeowing = false
        sprite.setTexture(group)
          .setOrigin(0.5, 0.78)
          .setScale(walker.baseScale * this.mapScaleX, walker.baseScale * this.mapScaleY)
          .play(`${group}-${walker.direction}`)
      })
    }

    update(_time, delta) {
      const step = Math.min(delta / 1000, 0.05)
      this.walkers.forEach((walker) => {
        const { sprite } = walker
        if (walker.isMeowing) return
        let dx = walker.target[0] - walker.x
        let dy = walker.target[1] - walker.y
        let distance = Math.hypot(dx, dy)
        if (distance < 16) {
          walker.target = this.randomRoadPoint(walker.group)
          dx = walker.target[0] - walker.x
          dy = walker.target[1] - walker.y
          distance = Math.hypot(dx, dy)
        }

        // Let walkers cross the full street while keeping their whole sprite clear of the kiosks.
        const direction = Math.abs(dx) > Math.abs(dy)
          ? (dx < 0 ? 'left' : 'right')
          : (dy < 0 ? 'up' : 'down')
        const travel = Math.min(walker.speed * step, distance)
        const lanes = map.road ?? ROAD_Y_RANGE
        const lane = walker.group === 'student' ? lanes.student : lanes.cat
        const safeDistance = Math.max(distance, 0.001)
        walker.x = Phaser.Math.Clamp(walker.x + (dx / safeDistance) * travel, 24, map.width - 24)
        walker.y = Phaser.Math.Clamp(walker.y + (dy / safeDistance) * travel, lane.top, lane.bottom)
        if (walker.direction !== direction) {
          walker.direction = direction
          sprite.play(`${walker.group}-${direction}`)
        }
        const frameIndex = sprite.anims.currentFrame?.index ?? 0
        const bob = walker.group === 'student' ? ([0, -1, 0, 1][frameIndex % 4]) : 0
        sprite.setPosition(walker.x * this.mapScaleX, (walker.y + bob) * this.mapScaleY)
        sprite.setDepth(18 + walker.y / map.height * 5)
      })
      this.cyclists.forEach((cyclist) => {
        cyclist.x += cyclist.direction * cyclist.speed * step
        if (cyclist.x >= map.width - 112) {
          cyclist.x = map.width - 112
          cyclist.direction = -1
          cyclist.sprite.setFlipX(true)
        } else if (cyclist.x <= 112) {
          cyclist.x = 112
          cyclist.direction = 1
          cyclist.sprite.setFlipX(false)
        }
        cyclist.sprite
          .setPosition(cyclist.x * this.mapScaleX, cyclist.y * this.mapScaleY)
          .setDepth(19 + cyclist.y / map.height * 5)
      })
    }
  }
}

function KiosAnimation({ kiosks, onKioskSelect, isModalOpen = false }) {
  const mountRef = useRef(null)
  const selectRef = useRef(onKioskSelect)
  const gameRef = useRef(null)
  const [isLoading, setIsLoading] = useState(true)
  const [loadProgress, setLoadProgress] = useState(0)
  const [isSmallScreen, setIsSmallScreen] = useState(() => window.matchMedia('(max-width: 900px)').matches)
  useEffect(() => { selectRef.current = onKioskSelect }, [onKioskSelect])
  useEffect(() => {
    const game = gameRef.current
    if (!game) return
    const canvas = mountRef.current?.querySelector('canvas')
    if (canvas) canvas.style.pointerEvents = isModalOpen ? 'none' : 'auto'
    const scene = game.scene.getScene('kios-road')
    if (scene?.input) scene.input.enabled = !isModalOpen
  }, [isModalOpen, isSmallScreen])
  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 900px)')
    const updateLayout = () => setIsSmallScreen(mediaQuery.matches)
    mediaQuery.addEventListener('change', updateLayout)
    return () => mediaQuery.removeEventListener('change', updateLayout)
  }, [])
  useEffect(() => {
    if (!mountRef.current) return undefined
    setIsLoading(true)
    setLoadProgress(0)
    const map = isSmallScreen ? PORTRAIT_MAP : LANDSCAPE_MAP
    const game = new Phaser.Game({ type: Phaser.AUTO, parent: mountRef.current, width: map.width, height: map.height, backgroundColor: '#6f392d', pixelArt: true, roundPixels: true, render: { antialias: false, pixelArt: true, roundPixels: true }, scale: { mode: Phaser.Scale.RESIZE, autoCenter: Phaser.Scale.CENTER_BOTH, width: map.width, height: map.height }, scene: createKiosScene(kiosks, map, (kiosk) => selectRef.current?.(kiosk), setLoadProgress, () => { setLoadProgress(100); setIsLoading(false) }), input: { activePointers: 3 } })
    gameRef.current = game
    return () => {
      gameRef.current = null
      game.destroy(true)
    }
  }, [kiosks, isSmallScreen])
  return (
    <div className={`kios-animation-panel${isSmallScreen ? ' is-portrait' : ''}`} id="kios-animation-panel" role="tabpanel" aria-labelledby="kios-animation-tab">
      <div className="kios-animation__stage">
        <div className="kios-animation__toolbar">
          <div className="kios-animation__notice" role="note">
            <span className="kios-animation__notice-icon" aria-hidden="true">i</span>
            <span>Klik kios untuk melihat info.</span>
          </div>
        </div>
        <div className={`kios-animation__frame${isLoading ? ' is-loading' : ''}`}>
          <div className="kios-animation__canvas" ref={mountRef} aria-label="Jalan kios pixel. Klik area kios untuk membuka kartu kios." />
          {isLoading && (
            <div className="kios-animation__loading" role="status" aria-live="polite">
              <div className="kios-animation__loading-card">
                <span className="kios-animation__loading-icon" aria-hidden="true">✦</span>
                <strong>Menyiapkan suasana kios...</strong>
                <div className="kios-animation__progress" role="progressbar" aria-label="Memuat animasi kios" aria-valuemin="0" aria-valuemax="100" aria-valuenow={loadProgress}>
                  <span style={{ width: `${loadProgress}%` }} />
                </div>
                <span className="kios-animation__loading-percent">{loadProgress}%</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default KiosAnimation
