<%@ page language="java" contentType="text/html; charset=UTF-8"
	pageEncoding="UTF-8"%>
<%@ taglib uri="http://java.sun.com/jsp/jstl/core" prefix="c"%>
<%@ page import="jakarta.servlet.http.HttpServletRequest"%>

<%
String currentPath = request.getRequestURI();
pageContext.setAttribute("currentPath", currentPath);
%>
<html>
<head>
	<link href="/css/SideBarStyle.css" rel="stylesheet" type="text/css">
	<script src="https://ajax.googleapis.com/ajax/libs/jquery/3.7.1/jquery.min.js"></script>
	<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.6/dist/css/bootstrap.min.css" rel="stylesheet">
	<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.6/dist/js/bootstrap.bundle.min.js"></script>
</head>
<body>
	
<div class="sidebar">
  <nav class="flex-column">
    <div class="sideLink"><a href="/">홈</a></div>
    <hr />
    
    <div><a class="collapsed sideElement" data-bs-toggle="collapse" href="#collapseInventory" role="button" aria-expanded="false" aria-controls="collapseInventory">
      재고관리
    </a></div>
    <div class="collapse" id="collapseInventory">
      <nav class="sb-sidenav-menu-nested">
        <div class="sideLinkDetail <c:if test="${currentPath == '/여기에 to에 들어갈 링크를 쓰시오'}">activatedLink</c:if>"><a href="/">품목관리</a></div>
        <div class="sideLinkDetail <c:if test="${currentPath == '/여기에 to에 들어갈 링크를 쓰시오'}">activatedLink</c:if>"><a href="/">재고관리</a></div>
      </nav>
    </div>

    <div><a class="collapsed sideElement" data-bs-toggle="collapse" href="#collapseBusiness" role="button" aria-expanded="false" aria-controls="collapseBusiness">
      영업관리
    </a></div>
    <div class="collapse" id="collapseBusiness">
      <nav class="sb-sidenav-menu-nested">
        <div class="sideLinkDetail <c:if test="${currentPath == '/여기에 to에 들어갈 링크를 쓰시오'}">activatedLink</c:if>"><a href="/" >견적서</a></div>
        <div class="sideLinkDetail <c:if test="${currentPath == '/여기에 to에 들어갈 링크를 쓰시오'}">activatedLink</c:if>"><a href="/">수주서</a></div>
        <div class="sideLinkDetail <c:if test="${currentPath == '/여기에 to에 들어갈 링크를 쓰시오'}">activatedLink</c:if>"><a href="/">거래처관리</a></div>
      </nav>
    </div>

    <div><a class="collapsed sideElement" data-bs-toggle="collapse" href="#collapseAccounting" role="button" aria-expanded="false" aria-controls="collapseAccounting">
      회계관리
    </a></div>
    <div class="collapse" id="collapseAccounting">
      <nav class="sb-sidenav-menu-nested">
        <div class="sideLinkDetail <c:if test="${currentPath == '/여기에 to에 들어갈 링크를 쓰시오'}">activatedLink</c:if>"><a href="/">전표</a></div>
      </nav>
    </div>

    <div><a class="collapsed sideElement" data-bs-toggle="collapse" href="#collapseFinance" role="button" aria-expanded="false" aria-controls="collapseFinance">
      금융관리
    </a></div>
    <div class="collapse" id="collapseFinance">
      <nav class="sb-sidenav-menu-nested">
        <div class="sideLinkDetail <c:if test="${currentPath == '/여기에 to에 들어갈 링크를 쓰시오'}">activatedLink</c:if>"><a href="/">자산</a></div>
        <div class="sideLinkDetail <c:if test="${currentPath == '/여기에 to에 들어갈 링크를 쓰시오'}">activatedLink</c:if>"><a href="/">입출금내역</a></div>
        <div class="sideLinkDetail <c:if test="${currentPath == '/여기에 to에 들어갈 링크를 쓰시오'}">activatedLink</c:if>"><a href="/">이체</a></div>
        <div class="sideLinkDetail <c:if test="${currentPath == '/여기에 to에 들어갈 링크를 쓰시오'}">activatedLink</c:if>"><a href="/">미수금</a></div>
      </nav>
    </div>

    <div><a class="collapsed sideElement" data-bs-toggle="collapse" href="#collapseHumanResource" role="button" aria-expanded="false" aria-controls="collapseHumanResource">
      인사관리
    </a></div>
    <div class="collapse" id="collapseHumanResource">
      <nav class="sb-sidenav-menu-nested">
        <div class="sideLinkDetail <c:if test="${currentPath == '/여기에 to에 들어갈 링크를 쓰시오'}">activatedLink</c:if>"><a href="/">조직도</a></div>
        <div class="sideLinkDetail <c:if test="${currentPath == '/여기에 to에 들어갈 링크를 쓰시오'}">activatedLink</c:if>"><a href="/">급여 기준 정보</a></div>
        <div class="sideLinkDetail <c:if test="${currentPath == '/여기에 to에 들어갈 링크를 쓰시오'}">activatedLink</c:if>"><a href="/">복리후생 등록</a></div>
      </nav>
    </div>
  </nav>
</div>
</body>
</html>