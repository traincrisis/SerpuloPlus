// --- SPORE SYSTEM ---
Events.on(ContentInitEvent, () => {
    const inv = Vars.content.block("serpuloplus-spore-invader");
    const col = Vars.content.block("serpuloplus-spore-collector");

    const dSand = Vars.content.block("darksand");
    const dSandWater = Vars.content.block("darksand-water");
    const dSandTainted = Vars.content.block("darksand-tainted-water");
    const tWater = Vars.content.block("tainted-water");
    const dTWater = Vars.content.block("deep-tainted-water");
    const moss = Vars.content.block("moss");
    const sMoss = Vars.content.block("spore-moss");
    const sand = Vars.content.block("sand-floor");
    const sWater = Vars.content.block("sand-water");
    const shWater = Vars.content.block("shallow-water");
    const dWater = Vars.content.block("deep-water");
    const grass = Vars.content.block("grass");

    const drawRange = (build) => {
        Draw.z(Layer.overlayUI);
        let s = 10 * Vars.tilesize;
        let xmin = build.x - s, xmax = build.x + s;
        let ymin = build.y - s, ymax = build.y + s;

        Drawf.dashLine(Pal.accent, xmin, ymin, xmax, ymin);
        Drawf.dashLine(Pal.accent, xmin, ymax, xmax, ymax);
        Drawf.dashLine(Pal.accent, xmin, ymin, xmin, ymax);
        Drawf.dashLine(Pal.accent, xmax, ymin, xmax, ymax);
        Draw.reset();
    };

    if (inv != null) {
        inv.buildType = () => extend(GenericCrafter.GenericCrafterBuild, inv, {
            drawSelect() {
                this.super$drawSelect();
                drawRange(this);
            },
            updateTile() {
                this.super$updateTile();
                this.progress = 0;
                if (this.efficiency > 0 && this.items.has(Items.sporePod) && this.timer.get(0, 30 / this.edelta())) {
                    let found = false;
                    let tx = this.tile.x + 1;
                    let ty = this.tile.y + 1;

                    for (let x = -10; x <= 9 && !found; x++) {
                        for (let y = -10; y <= 9 && !found; y++) {
                            let targetTile = Vars.world.tile(tx + x, ty + y);
                            if (!targetTile) continue;
                            let fId = targetTile.floor().name;
                            let bId = targetTile.block().name;
                            let changed = false;

                            // Floor conversions
                            if (fId === "sand-floor") { targetTile.setFloor(dSand); changed = true; }
                            else if (fId === "sand-water") { targetTile.setFloor(dSandWater); changed = true; }
                            else if (fId === "darksand-water") { targetTile.setFloor(dSandTainted); changed = true; }
                            else if (fId === "shallow-water") { targetTile.setFloor(tWater); changed = true; }
                            else if (fId === "deep-water") { targetTile.setFloor(dTWater); changed = true; }
                            else if (fId === "grass") { targetTile.setFloor(Math.random() < 0.01 ? sMoss : moss); changed = true; }

                            // Block/Tree conversions
                            if (bId === "shrubs") { targetTile.setNet(Blocks.sporeWall); changed = true; }
                            else if (bId === "sand-wall") { targetTile.setNet(Blocks.duneWall); changed = true; }
                            else if (bId === "sand-boulder") { targetTile.setNet(Blocks.basaltBoulder); changed = true; }
                            else if (bId === "beryllic-boulder") { targetTile.setNet(Blocks.sporeCluster); changed = true; }
                            // NEW: Pine to Spore Pine
                            else if (bId === "pine") { targetTile.setNet(Blocks.sporePine); changed = true; }

                            if (changed) {
                                found = true;
                                Fx.pulverizeSmall.at(targetTile.worldx(), targetTile.worldy());
                            }
                        }
                    }
                    if (found) {
                        this.items.remove(Items.sporePod, 1);
                        Fx.smeltsmoke.at(this.x, this.y);
                    }
                }
            }
        });
    }

    if (col != null) {
        col.buildType = () => {
            let tickCount = 0;
            return extend(GenericCrafter.GenericCrafterBuild, col, {
                drawSelect() {
                    this.super$drawSelect();
                    drawRange(this);
                },
                updateTile() {
                    this.super$updateTile();
                    this.progress = 0;
                    if (this.efficiency > 0) tickCount += this.edelta();
                    if (tickCount >= 30) {
                        tickCount = 0;
                        let count = 0;
                        let tx = this.tile.x + 1;
                        let ty = this.tile.y + 1;

                        for (let x = -10; x <= 9; x++) {
                            for (let y = -10; y <= 9; y++) {
                                let targetTile = Vars.world.tile(tx + x, ty + y);
                                if (!targetTile) continue;
                                let fId = targetTile.floor().name;
                                let bId = targetTile.block().name;
                                let changed = false;

                                // Floor reverse
                                if (fId === "darksand-tainted-water") { targetTile.setFloor(dSandWater); changed = true; }
                                else if (fId === "darksand-water") { targetTile.setFloor(sWater); changed = true; }
                                else if (fId === "darksand") { targetTile.setFloor(sand); changed = true; }
                                else if (fId === "tainted-water") { targetTile.setFloor(shWater); changed = true; }
                                else if (fId === "deep-tainted-water") { targetTile.setFloor(dWater); changed = true; }
                                else if (fId === "moss" || fId === "spore-moss") { targetTile.setFloor(grass); changed = true; }

                                // Block reverse
                                if (bId === "spore-wall") { targetTile.setNet(Blocks.shrubs); changed = true; }
                                else if (bId === "dune-wall") { targetTile.setNet(Blocks.sandWall); changed = true; }
                                else if (bId === "basalt-boulder") { targetTile.setNet(Blocks.sandBoulder); changed = true; }
                                else if (bId === "spore-cluster") { targetTile.setNet(Blocks.beryllicBoulder); changed = true; }
                                // NEW: Spore Pine back to Pine
                                else if (bId === "spore-pine") { targetTile.setNet(Blocks.pine); changed = true; }

                                if (changed) {
                                    Fx.pulverizeSmall.at(targetTile.worldx(), targetTile.worldy());
                                    count++;
                                    break;
                                }
                            }
                            if (count > 0) break;
                        }
                        if (count > 0) {
                            this.items.add(Items.sporePod, count);
                            Fx.heal.at(this.x, this.y);
                        }
                    }
                }
            });
        };
    }
}); 
