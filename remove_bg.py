from PIL import Image
import os

def remove_white_background(input_path, output_path, tolerance=15):
    """
    Carrega uma imagem, remove o fundo branco substituindo pixels brancos 
    (dentro da tolerância) por transparência (Alpha = 0) e salva o resultado.
    """
    if not os.path.exists(input_path):
        print(f"Erro: O arquivo de entrada não existe: {input_path}")
        return
        
    print(f"Processando imagem: {input_path}...")
    
    # Abre a imagem e converte para o formato RGBA (suporta transparência)
    img = Image.open(input_path).convert("RGBA")
    pixels = img.getdata()
    
    novos_pixels = []
    for pixel in pixels:
        r, g, b, a = pixel
        
        # Distância Euclidiana ou tolerância absoluta da cor branca (255, 255, 255)
        if abs(r - 255) <= tolerance and abs(g - 255) <= tolerance and abs(b - 255) <= tolerance:
            # Torna o pixel 100% transparente (a = 0)
            novos_pixels.append((255, 255, 255, 0))
        else:
            # Mantém o pixel original intacto
            novos_pixels.append(pixel)
            
    # Atualiza a imagem com os novos pixels e salva
    img.putdata(novos_pixels)
    img.save(output_path, "PNG")
    print(f"Concluído! Imagem transparente salva com sucesso em: {output_path}\n")

if __name__ == "__main__":
    # Caminhos relativos a partir da raiz do projeto
    raw_mago = "src/assets/raw_astromage.png"
    out_mago = "public/astromage.png"
    
    raw_portal = "src/assets/raw_blackhole.png"
    out_portal = "public/blackhole.png"
    
    raw_floor = "src/assets/raw_tile_floor.png"
    out_floor = "public/tile_floor.png"
    
    raw_wall = "src/assets/raw_tile_wall.png"
    out_wall = "public/tile_wall.png"
    
    # Executa a limpeza do fundo branco
    remove_white_background(raw_mago, out_mago, tolerance=20)
    remove_white_background(raw_portal, out_portal, tolerance=20)
    remove_white_background(raw_floor, out_floor, tolerance=15)
    remove_white_background(raw_wall, out_wall, tolerance=15)
