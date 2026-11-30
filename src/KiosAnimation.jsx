import { useEffect, useRef, useState } from 'react'
import Phaser from 'phaser'
import './KiosAnimation.css'

const MAP_WIDTH = 1672
const MAP_HEIGHT = 938
const STUDENTS = [
  '/assets/sprites/students/student-male-short-part.png',
  '/assets/sprites/students/student-male-wavy.png',
  '/assets/sprites/students/student-female-ponytail.png',
  '/assets/sprites/students/student-female-bob.png',
]
const STALL_HOTSPOTS = [
  [0, 0, 272, 318], [273, 0, 283, 318], [557, 0, 276, 318], [834, 0, 285, 318], [1120, 0, 278, 318], [1399, 0, 273, 318],
  [0, 626, 277, 312], [278, 626, 280, 312], [559, 626, 278, 312], [838, 626, 280, 312], [1119, 626, 280, 312], [1400, 626, 272, 312],
]
const ROAD_Y_RANGE = {
  student: { top: 380, bottom: 614 },
  cat: { top: 348, bottom: 618 },
}

function createKiosScene(kiosks, onKioskSelect, onLoadProgress, onLoadComplete) {
  return class KiosRoadScene extends Phaser.Scene {
    constructor() { super('kios-road'); this.walkers = [] }

    preload() {
      this.load.on('progress', (progress) => onLoadProgress(Math.round(progress * 100)))
      this.load.image('kios-road', '/kios-samping-untar-12.png')
      STUDENTS.forEach((path, index) => this.load.spritesheet(`student-${index}`, path, { frameWidth: 40, frameHeight: 40 }))
      this.load.spritesheet('black-cat', '/assets/sprites/cats/black-cat.png', { frameWidth: 40, frameHeight: 40 })
      this.load.spritesheet('orange-cat', '/assets/sprites/cats/orange-cat.png', { frameWidth: 40, frameHeight: 40 })
    }

    create() {
      this.add.image(MAP_WIDTH / 2, MAP_HEIGHT / 2, 'kios-road').setDisplaySize(MAP_WIDTH, MAP_HEIGHT).setDepth(0)
      this.createHotspots()
      this.createAnimations()
      this.createWalkers()
      this.input.setDefaultCursor('default')
      this.time.delayedCall(100, onLoadComplete)
    }

    createHotspots() {
      kiosks.slice(0, STALL_HOTSPOTS.length).forEach((kiosk, index) => {
        const [x, y, width, height] = STALL_HOTSPOTS[index]
        const hitArea = this.add.rectangle(x + width / 2, y + height / 2, width, height, 0xffffff, 0.001)
          .setDepth(5).setInteractive({ useHandCursor: true })
        hitArea.on('pointerover', () => this.input.setDefaultCursor('pointer'))
        hitArea.on('pointerout', () => this.input.setDefaultCursor('default'))
        hitArea.on('pointerup', () => onKioskSelect(kiosk))
      })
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
    }

    randomRoadPoint(group) {
      const lane = group === 'student' ? ROAD_Y_RANGE.student : ROAD_Y_RANGE.cat
      return [Phaser.Math.Between(32, MAP_WIDTH - 32), Phaser.Math.Between(lane.top, lane.bottom)]
    }

    createWalkers() {
      for (let i = 0; i < 6; i += 1) {
        const [x, y] = this.randomRoadPoint('student')
        const studentIndex = i % STUDENTS.length
        const sprite = this.add.sprite(x, y, `student-${studentIndex}`).setOrigin(0.5, 0.88).setScale(2).setDepth(20 + y / MAP_HEIGHT)
        sprite.play(`student-${studentIndex}-down`)
        this.walkers.push({ sprite, group: 'student', index: studentIndex, direction: 'down', x, y, target: this.randomRoadPoint('student'), speed: 55 + (i % 3) * 8 })
      }
      ;['black-cat', 'orange-cat'].forEach((key, i) => {
        const [x, y] = this.randomRoadPoint('cat')
        const sprite = this.add.sprite(x, y, key).setOrigin(0.5, 0.78).setScale(1.05).setDepth(18 + y / MAP_HEIGHT)
        sprite.play(`${key}-down`)
        this.walkers.push({ sprite, group: key, index: 0, direction: 'down', x, y, target: this.randomRoadPoint('cat'), speed: 32 + i * 4 })
      })
    }

    update(_time, delta) {
      const step = Math.min(delta / 1000, 0.05)
      this.walkers.forEach((walker) => {
        const { sprite } = walker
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
        const lane = walker.group === 'student' ? ROAD_Y_RANGE.student : ROAD_Y_RANGE.cat
        const safeDistance = Math.max(distance, 0.001)
        walker.x = Phaser.Math.Clamp(walker.x + (dx / safeDistance) * travel, 24, MAP_WIDTH - 24)
        walker.y = Phaser.Math.Clamp(walker.y + (dy / safeDistance) * travel, lane.top, lane.bottom)
        if (walker.direction !== direction) {
          walker.direction = direction
          sprite.play(`${walker.group}-${direction}`)
        }
        const frameIndex = sprite.anims.currentFrame?.index ?? 0
        const bob = walker.group === 'student' ? ([0, -1, 0, 1][frameIndex % 4]) : 0
        sprite.setPosition(walker.x, walker.y + bob)
        sprite.setDepth(18 + walker.y / MAP_HEIGHT * 5)
      })
    }
  }
}

function KiosAnimation({ kiosks, onKioskSelect }) {
  const mountRef = useRef(null)
  const stageRef = useRef(null)
  const selectRef = useRef(onKioskSelect)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [loadProgress, setLoadProgress] = useState(0)
  useEffect(() => { selectRef.current = onKioskSelect }, [onKioskSelect])
  useEffect(() => {
    const syncFullscreen = () => setIsFullscreen(document.fullscreenElement === stageRef.current)
    document.addEventListener('fullscreenchange', syncFullscreen)
    return () => document.removeEventListener('fullscreenchange', syncFullscreen)
  }, [])
  useEffect(() => {
    if (!isExpanded) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previousOverflow }
  }, [isExpanded])
  useEffect(() => {
    if (!mountRef.current) return undefined
    const game = new Phaser.Game({ type: Phaser.AUTO, parent: mountRef.current, width: MAP_WIDTH, height: MAP_HEIGHT, backgroundColor: '#6f392d', pixelArt: true, roundPixels: true, render: { antialias: false, pixelArt: true, roundPixels: true }, scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH, width: MAP_WIDTH, height: MAP_HEIGHT }, scene: createKiosScene(kiosks, (kiosk) => selectRef.current?.(kiosk), setLoadProgress, () => { setLoadProgress(100); setIsLoading(false) }), input: { activePointers: 3 } })
    return () => game.destroy(true)
  }, [kiosks])
  const isLarge = isFullscreen || isExpanded
  const toggleFullscreen = async () => {
    if (isExpanded) {
      setIsExpanded(false)
      return
    }
    if (document.fullscreenElement === stageRef.current) {
      await document.exitFullscreen()
      return
    }
    try {
      if (!stageRef.current?.requestFullscreen) throw new Error('Fullscreen tidak tersedia')
      await stageRef.current.requestFullscreen()
    } catch {
      setIsExpanded(true)
    }
  }
  return (
    <div className="kios-animation-panel" id="kios-animation-panel" role="tabpanel" aria-labelledby="kios-animation-tab">
      <div ref={stageRef} className={`kios-animation__stage${isExpanded ? ' is-expanded' : ''}`}>
        <div className="kios-animation__toolbar">
          <div className="kios-animation__notice" role="note">
            <span className="kios-animation__notice-icon" aria-hidden="true">i</span>
            <span>Klik gambar kios untuk melihat informasinya.</span>
          </div>
          <button
            className="kios-animation__fullscreen"
            type="button"
            aria-label={isLarge ? 'Kecilkan tampilan animasi' : 'Perbesar tampilan animasi'}
            aria-pressed={isLarge}
            title={isLarge ? 'Kecilkan' : 'Perbesar layar'}
            onClick={toggleFullscreen}
          >
            <span aria-hidden="true">⛶</span>
            <span>{isLarge ? 'Kecilkan' : 'Perbesar'}</span>
          </button>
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
