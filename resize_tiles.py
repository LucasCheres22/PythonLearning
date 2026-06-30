from PIL import Image
import os

def crop_and_resize(image_path, target_size=(64, 64)):
    """
    Detecta os limites do conteúdo (removendo bordas transparentes) 
    e redimensiona a imagem para preencher exatamente o tamanho quadrado (target_size).
    """
    if not os.path.exists(image_path):
        print(f"Erro: O arquivo não existe: {image_path}")
        return
        
    img = Image.open(image_path).convert("RGBA")
    
    # Encontra a caixa limitadora (bbox) dos pixels não transparentes (Alpha > 0)
    bbox = img.getbbox()
    
    if bbox:
        print(f"Ajustando {image_path}: caixa delimitadora {bbox} encontrada.")
        # Recorta a imagem para remover as margens transparentes
        img_cropped = img.crop(bbox)
        # Redimensiona com interpolação Lanczos para preencher 100% do bloco
        img_resized = img_cropped.resize(target_size, Image.Resampling.LANCZOS)
        # Salva o arquivo final
        img_resized.save(image_path, "PNG")
        print(f"Sucesso! {image_path} redimensionada com encaixe perfeito para {target_size}.\n")
    else:
        print(f"Aviso: A imagem {image_path} está totalmente transparente.\n")

if __name__ == "__main__":
    # Redimensiona os tiles transparentes da pasta public para preenchimento de 100% dos blocos
    crop_and_resize("public/tile_floor.png", (64, 64))
    crop_and_resize("public/tile_wall.png", (64, 64))
