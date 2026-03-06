import os
import shutil

# Fix the main repository's typst-packages
base = "/home/matthias/workBench/obsidian-typst-render"
packages_dir = os.path.join(base, "typst-packages")
local_dir = os.path.join(packages_dir, "local")

if not os.path.exists(local_dir):
    os.makedirs(local_dir, exist_ok=True)
    for item in os.listdir(packages_dir):
        if item == "local":
            continue
        src = os.path.join(packages_dir, item)
        dst = os.path.join(local_dir, item)
        shutil.move(src, dst)

# Fix the examples/vault's typst-packages
vault_packages_dir = os.path.join(base, "examples", "vault", "typst-packages")
vault_local_dir = os.path.join(vault_packages_dir, "local")

if os.path.exists(vault_packages_dir) and not os.path.exists(vault_local_dir):
    os.makedirs(vault_local_dir, exist_ok=True)
    for item in os.listdir(vault_packages_dir):
        if item == "local":
            continue
        src = os.path.join(vault_packages_dir, item)
        dst = os.path.join(vault_local_dir, item)
        shutil.move(src, dst)

print("Restructured typst-packages to include 'local' namespace.")
