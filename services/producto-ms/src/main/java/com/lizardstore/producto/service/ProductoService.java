package com.lizardstore.producto.service;

import com.lizardstore.producto.dto.ProductoRequest;
import com.lizardstore.producto.dto.ProductoResponse;

import java.util.List;

public interface ProductoService {

    ProductoResponse create(ProductoRequest request);

    List<ProductoResponse> findAll();

    ProductoResponse findById(Integer id);

    ProductoResponse update(Integer id, ProductoRequest request);

    void delete(Integer id);

    ProductoResponse findDetalleById(Integer id);
}
